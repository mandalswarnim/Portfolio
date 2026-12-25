// swift scripts/person.swift upright-image.png mask.png
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(url: URL(fileURLWithPath: args[1])).perform([request])
guard let result = request.results?.first else { fatalError("Missing person mask") }
let mask = CIImage(cvPixelBuffer: result.pixelBuffer)
try CIContext().writePNGRepresentation(of: mask, to: URL(fileURLWithPath: args[2]),
    format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
