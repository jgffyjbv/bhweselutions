// usage: swift render.swift events.json out.caf   — plays the notes through the Mac's built-in GS instruments, offline.
import AVFoundation
let a = CommandLine.arguments
let root = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[1]))) as! [String: Any]
let evs = root["events"] as! [[Any]]; let length = root["length"] as! Double
let programs = root["programs"] as! [String: Int]
let dls = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")
let sr = 44100.0
let engine = AVAudioEngine()
let fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 2)!
try engine.enableManualRenderingMode(.offline, format: fmt, maximumFrameCount: 4096)
let reverb = AVAudioUnitReverb(); reverb.loadFactoryPreset(.mediumHall); reverb.wetDryMix = 18
let bus = AVAudioMixerNode()
engine.attach(bus); engine.attach(reverb)
engine.connect(bus, to: reverb, format: fmt); engine.connect(reverb, to: engine.mainMixerNode, format: fmt)
let mixSet: [String: (Float, Float)] = ["clar": (0.95, -0.18), "vln": (0.85, 0.22), "guit": (0.75, -0.35), "bass": (0.9, 0.0), "pad": (0.5, 0.15), "tamb": (0.45, 0.3)]
var smp: [String: AVAudioUnitSampler] = [:]
for (name, prog) in programs {
  let s = AVAudioUnitSampler(); engine.attach(s); engine.connect(s, to: bus, format: fmt)
  if prog < 0 { try s.loadSoundBankInstrument(at: dls, program: 0, bankMSB: UInt8(kAUSampler_DefaultPercussionBankMSB), bankLSB: 0) }
  else { try s.loadSoundBankInstrument(at: dls, program: UInt8(prog), bankMSB: UInt8(kAUSampler_DefaultMelodicBankMSB), bankLSB: 0) }
  let m = mixSet[name] ?? (0.8, 0); s.volume = m.0; s.pan = m.1
  smp[name] = s
}
try engine.start()
struct N { let f: Int64; let on: Bool; let s: AVAudioUnitSampler; let n: UInt8; let v: UInt8 }
var list: [N] = []
for e in evs {
  let t = (e[0] as! NSNumber).doubleValue, d = (e[1] as! NSNumber).doubleValue
  let s = smp[e[2] as! String]!, n = UInt8((e[3] as! NSNumber).intValue), v = UInt8((e[4] as! NSNumber).intValue)
  list.append(N(f: Int64(t * sr), on: true, s: s, n: n, v: v))
  list.append(N(f: Int64((t + d) * sr), on: false, s: s, n: n, v: 0))
}
list.sort { $0.f != $1.f ? $0.f < $1.f : (!$0.on && $1.on) }   // note-offs first at the same moment
let out = try AVAudioFile(forWriting: URL(fileURLWithPath: a[2]), settings: fmt.settings)
let buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: engine.manualRenderingMaximumFrameCount)!
let total = Int64(length * sr); var pos: Int64 = 0; var i = 0; let block: Int64 = 64
while pos < total {
  while i < list.count && list[i].f < pos + block {
    let x = list[i]; if x.on { x.s.startNote(x.n, withVelocity: x.v, onChannel: 0) } else { x.s.stopNote(x.n, onChannel: 0) }
    i += 1
  }
  let n = AVAudioFrameCount(min(block, total - pos))
  let st = try engine.renderOffline(n, to: buf)
  if st != .success { print("render status", st.rawValue); break }
  try out.write(from: buf); pos += Int64(n)
}
print("rendered", Double(pos) / sr, "s,", list.count / 2, "notes")
