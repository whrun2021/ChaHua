import AppKit
import CoreImage
import Foundation
import Vision

guard CommandLine.arguments.count >= 3 else {
    fputs("Usage: cutout <inputImage> <outputPng> [maxSize]\n", stderr)
    exit(1)
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2])
let maxSize = CommandLine.arguments.count >= 4 ? (Int(CommandLine.arguments[3]) ?? 512) : 512

guard let inputCI = CIImage(contentsOf: inputURL) else {
    fputs("Failed to load image: \(inputURL.path)\n", stderr)
    exit(1)
}

let handler = VNImageRequestHandler(ciImage: inputCI, options: [:])
let request = VNGenerateForegroundInstanceMaskRequest()

do {
    try handler.perform([request])
} catch {
    fputs("Vision mask request failed: \(error)\n", stderr)
    exit(1)
}

guard let result = request.results?.first, !result.allInstances.isEmpty else {
    fputs("No foreground instance detected for: \(inputURL.path)\n", stderr)
    exit(1)
}

let maskPixelBuffer: CVPixelBuffer
do {
    maskPixelBuffer = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)
} catch {
    fputs("Failed to generate scaled mask: \(error)\n", stderr)
    exit(1)
}

let maskCI = CIImage(cvPixelBuffer: maskPixelBuffer)
let extent = inputCI.extent

// Slight edge contraction (0.5px morphology minimum) to remove neutral gray fringe
let erodedMask = maskCI
    .applyingFilter("CIMorphologyMinimum", parameters: [kCIInputRadiusKey: 0.6])
    .cropped(to: extent)

// Slightly tighten alpha curve so translucent background wisps drop cleanly
let tightenedMask = erodedMask.applyingFilter("CIColorMatrix", parameters: [
    "inputRVector": CIVector(x: 1.15, y: 0, z: 0, w: 0),
    "inputGVector": CIVector(x: 0, y: 1.15, z: 0, w: 0),
    "inputBVector": CIVector(x: 0, y: 0, z: 1.15, w: 0),
    "inputBiasVector": CIVector(x: -0.06, y: -0.06, z: -0.06, w: 0)
]).cropped(to: extent)

let transparentBg = CIImage(color: CIColor(red: 0, green: 0, blue: 0, alpha: 0)).cropped(to: extent)

guard let blendFilter = CIFilter(name: "CIBlendWithMask") else {
    fputs("Failed to create CIBlendWithMask\n", stderr)
    exit(1)
}
blendFilter.setValue(inputCI, forKey: kCIInputImageKey)
blendFilter.setValue(transparentBg, forKey: kCIInputBackgroundImageKey)
blendFilter.setValue(tightenedMask, forKey: kCIInputMaskImageKey)

guard let outputCI = blendFilter.outputImage?.cropped(to: extent) else {
    fputs("Failed to compose masked image\n", stderr)
    exit(1)
}

let ciContext = CIContext(options: [.useSoftwareRenderer: false])
guard let cgImage = ciContext.createCGImage(outputCI, from: extent) else {
    fputs("Failed to render CGImage\n", stderr)
    exit(1)
}

let width = cgImage.width
let height = cgImage.height
let bytesPerPixel = 4
let bytesPerRow = width * bytesPerPixel
var rawData = [UInt8](repeating: 0, count: height * bytesPerRow)

guard let colorSpace = CGColorSpace(name: CGColorSpace.sRGB),
      let bitmapCtx = CGContext(
        data: &rawData,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: bytesPerRow,
        space: colorSpace,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
      ) else {
    fputs("Failed to allocate RGBA bitmap context\n", stderr)
    exit(1)
}

bitmapCtx.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))

// Compute bounding box of pixels with alpha > 12
var minX = width
var minY = height
var maxX = -1
var maxY = -1

for y in 0..<height {
    let rowOffset = y * bytesPerRow
    for x in 0..<width {
        let a = rawData[rowOffset + x * 4 + 3]
        if a > 12 {
            if x < minX { minX = x }
            if x > maxX { maxX = x }
            if y < minY { minY = y }
            if y > maxY { maxY = y }
        }
    }
}

guard maxX >= minX, maxY >= minY else {
    fputs("Cutout resulted in empty image: \(inputURL.path)\n", stderr)
    exit(1)
}

let pad = 10
let cropX = max(0, minX - pad)
let cropY = max(0, minY - pad)
let cropMaxX = min(width - 1, maxX + pad)
let cropMaxY = min(height - 1, maxY + pad)
let cropRect = CGRect(
    x: cropX,
    y: cropY,
    width: cropMaxX - cropX + 1,
    height: cropMaxY - cropY + 1
)

guard let croppedCG = bitmapCtx.makeImage()?.cropping(to: cropRect) else {
    fputs("Failed to crop image\n", stderr)
    exit(1)
}

let srcW = CGFloat(croppedCG.width)
let srcH = CGFloat(croppedCG.height)
let scale = min(1.0, CGFloat(maxSize) / max(srcW, srcH))
let dstW = max(1, Int((srcW * scale).rounded()))
let dstH = max(1, Int((srcH * scale).rounded()))

guard let outCtx = CGContext(
    data: nil,
    width: dstW,
    height: dstH,
    bitsPerComponent: 8,
    bytesPerRow: dstW * 4,
    space: colorSpace,
    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
) else {
    fputs("Failed to create output context\n", stderr)
    exit(1)
}

outCtx.interpolationQuality = .high
outCtx.draw(croppedCG, in: CGRect(x: 0, y: 0, width: dstW, height: dstH))

guard let finalCG = outCtx.makeImage() else {
    fputs("Failed to build final CGImage\n", stderr)
    exit(1)
}

let outDir = outputURL.deletingLastPathComponent()
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

let rep = NSBitmapImageRep(cgImage: finalCG)
guard let pngData = rep.representation(using: .png, properties: [:]) else {
    fputs("Failed to encode PNG\n", stderr)
    exit(1)
}

do {
    try pngData.write(to: outputURL)
    print("OK \(outputURL.lastPathComponent) (\(dstW)x\(dstH), \(pngData.count) bytes)")
} catch {
    fputs("Failed to write PNG: \(error)\n", stderr)
    exit(1)
}
