// Run from the repository root. Read private input only from stdin.
import Foundation
import CommonCrypto
import CryptoKit

struct Invitation: Decodable {
    let code: String
    let url: String
    let greeting: String
}
struct Payload: Encodable {
    let url: String
    let greeting: String
}
struct BundleData: Encodable {
    let salt: Data
    let iterations: UInt32
    let entries: [Data]
}
enum InputError: Error { case invalidInvitation, keyDerivation }
let input = try JSONDecoder().decode([Invitation].self, from: FileHandle.standardInput.readDataToEndOfFile())
guard !input.isEmpty else { throw InputError.invalidInvitation }
let salt = SymmetricKey(size: .bits128).withUnsafeBytes { Data($0) }
let rounds: UInt32 = 600_000
var codes = Set<String>()
var entries = [Data]()
var separators = CharacterSet.whitespacesAndNewlines
separators.remove(charactersIn: "\u{0085}")
separators.insert(charactersIn: "-\u{FEFF}")
for item in input {
    // Match JavaScript whitespace and hyphen handling, including pasted BOMs.
    let code = item.code.uppercased().components(separatedBy: separators)
        .joined().precomposedStringWithCanonicalMapping
    guard !code.isEmpty,
          codes.insert(code).inserted, !item.greeting.isEmpty,
          let url = URL(string: item.url), url.scheme == "https",
          ["forms.gle", "docs.google.com"].contains(url.host ?? "") else {
        throw InputError.invalidInvitation
    }
    var key = [UInt8](repeating: 0, count: 32)
    let status = CCKeyDerivationPBKDF(CCPBKDFAlgorithm(kCCPBKDF2), code, code.utf8.count,
        [UInt8](salt), salt.count, CCPseudoRandomAlgorithm(kCCPRFHmacAlgSHA256), rounds, &key, 32)
    guard status == kCCSuccess else { throw InputError.keyDerivation }
    let payload = try JSONEncoder().encode(Payload(url: item.url, greeting: item.greeting))
    let sealed = try AES.GCM.seal(payload, using: SymmetricKey(data: key))
    // CryptoKit combines the 12-byte nonce, ciphertext and authentication tag.
    entries.append(sealed.combined!)
}
let output = BundleData(salt: salt, iterations: rounds, entries: entries)
try JSONEncoder().encode(output).write(to: URL(fileURLWithPath: "assets/invitations.json"), options: .atomic)
