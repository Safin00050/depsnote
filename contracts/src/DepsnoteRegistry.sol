// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IPrimusZKTLS, Attestation} from "./IPrimusZKTLS.sol";

contract DepsnoteRegistry {
    IPrimusZKTLS public immutable primus;

    struct Note {
        string system;
        string name;
        string version;
        uint32 advisoryCount;
        uint64 attestedAt;
        address attester;
        address recorder;
    }

    mapping(bytes32 => Note) public notes;

    event Noted(
        bytes32 indexed id,
        string name,
        string version,
        uint32 advisoryCount,
        address indexed recorder
    );

    error BadUrl();
    error MissingAttestor();
    error MissingFields();
    error FieldMismatch();

    constructor(address primusAddress) {
        primus = IPrimusZKTLS(primusAddress);
    }

    function record(
        Attestation calldata attestation,
        string calldata name,
        string calldata version
    ) external returns (bytes32 id) {
        primus.verifyAttestation(attestation);
        if (!_fromDepsDev(attestation.request.url)) revert BadUrl();
        if (attestation.attestors.length == 0) revert MissingAttestor();

        (string memory disclosedName, string memory disclosedVersion, string memory system, uint32 advisoryCount) =
            _fieldsFromData(attestation.data, name, version);

        id = keccak256(abi.encode(attestation.request.url, attestation.timestamp, disclosedName, disclosedVersion, msg.sender));
        notes[id] = Note({
            system: system,
            name: disclosedName,
            version: disclosedVersion,
            advisoryCount: advisoryCount,
            attestedAt: attestation.timestamp,
            attester: attestation.attestors[0].attestorAddr,
            recorder: msg.sender
        });
        emit Noted(id, disclosedName, disclosedVersion, advisoryCount, msg.sender);
    }

    function _fieldsFromData(
        string calldata data,
        string calldata name,
        string calldata version
    )
        private
        pure
        returns (string memory disclosedName, string memory disclosedVersion, string memory system, uint32 advisoryCount)
    {
        bytes memory raw = bytes(data);
        disclosedName = _jsonString(raw, "name");
        disclosedVersion = _jsonString(raw, "version");
        if (bytes(disclosedName).length > 0 && bytes(disclosedVersion).length > 0) {
            if (!_same(disclosedName, name) || !_same(disclosedVersion, version)) revert FieldMismatch();
            system = _jsonString(raw, "system");
            advisoryCount = _advisoryCount(_jsonString(raw, "advisoryKeys"));
            if (bytes(system).length == 0) revert MissingFields();
            return (disclosedName, disclosedVersion, system, advisoryCount);
        }

        for (uint256 index = 0; index < 8; index++) {
            string memory prefix = string.concat("p", _digit(index), ".");
            disclosedName = _jsonString(raw, string.concat(prefix, "name"));
            disclosedVersion = _jsonString(raw, string.concat(prefix, "version"));
            if (bytes(disclosedName).length == 0 || bytes(disclosedVersion).length == 0) continue;
            if (!_same(disclosedName, name) || !_same(disclosedVersion, version)) continue;
            system = _jsonString(raw, string.concat(prefix, "system"));
            advisoryCount = _advisoryCount(_jsonString(raw, string.concat(prefix, "advisoryKeys")));
            if (bytes(system).length == 0) revert MissingFields();
            return (disclosedName, disclosedVersion, system, advisoryCount);
        }
        revert MissingFields();
    }

    function _jsonString(bytes memory data, string memory key) private pure returns (string memory) {
        bytes memory needle = bytes(string.concat("\"", key, "\":\""));
        (uint256 at, bool found) = _indexOf(data, needle);
        if (!found) return "";
        uint256 start = at + needle.length;
        bytes memory out = new bytes(data.length - start);
        uint256 n = 0;
        bool escaped = false;
        for (uint256 i = start; i < data.length; i++) {
            bytes1 char = data[i];
            if (escaped) {
                out[n++] = char;
                escaped = false;
                continue;
            }
            if (char == "\\") {
                escaped = true;
                continue;
            }
            if (char == "\"") {
                bytes memory exact = new bytes(n);
                for (uint256 k = 0; k < n; k++) exact[k] = out[k];
                return string(exact);
            }
            out[n++] = char;
        }
        return "";
    }

    function _advisoryCount(string memory raw) private pure returns (uint32) {
        bytes memory value = bytes(raw);
        uint32 count = 0;
        for (uint256 i = 0; i < value.length; i++) {
            if (value[i] == "{") count += 1;
        }
        return count;
    }

    function _indexOf(bytes memory haystack, bytes memory needle) private pure returns (uint256, bool) {
        if (needle.length == 0 || haystack.length < needle.length) return (0, false);
        for (uint256 i = 0; i <= haystack.length - needle.length; i++) {
            bool matched = true;
            for (uint256 j = 0; j < needle.length; j++) {
                if (haystack[i + j] != needle[j]) {
                    matched = false;
                    break;
                }
            }
            if (matched) return (i, true);
        }
        return (0, false);
    }

    function _same(string memory left, string memory right) private pure returns (bool) {
        return keccak256(bytes(left)) == keccak256(bytes(right));
    }

    function _digit(uint256 value) private pure returns (string memory) {
        bytes memory out = new bytes(1);
        out[0] = bytes1(uint8(48 + value));
        return string(out);
    }

    function _fromDepsDev(string calldata url) private pure returns (bool) {
        bytes memory value = bytes(url);
        bytes memory prefix = bytes("https://api.deps.dev/");
        if (value.length >= prefix.length && _startsWith(value, prefix)) return true;
        // A batch proof may carry the request list as JSON rather than one URL.
        bytes memory nested = bytes("\"https://api.deps.dev/");
        (, bool found) = _indexOf(value, nested);
        return found;
    }

    function _startsWith(bytes memory value, bytes memory prefix) private pure returns (bool) {
        for (uint256 i = 0; i < prefix.length; i++) {
            if (value[i] != prefix[i]) return false;
        }
        return true;
    }
}
