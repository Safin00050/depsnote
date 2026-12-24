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

    constructor(address primusAddress) {
        primus = IPrimusZKTLS(primusAddress);
    }

    function record(
        Attestation calldata attestation,
        string calldata system,
        string calldata name,
        string calldata version,
        uint32 advisoryCount
    ) external returns (bytes32 id) {
        primus.verifyAttestation(attestation);
        if (!_fromDepsDev(attestation.request.url)) revert BadUrl();
        if (attestation.attestors.length == 0) revert MissingAttestor();

        id = keccak256(abi.encode(attestation.request.url, attestation.timestamp, name, version, msg.sender));
        notes[id] = Note({
            system: system,
            name: name,
            version: version,
            advisoryCount: advisoryCount,
            attestedAt: attestation.timestamp,
            attester: attestation.attestors[0].attestorAddr,
            recorder: msg.sender
        });
        emit Noted(id, name, version, advisoryCount, msg.sender);
    }

    function _fromDepsDev(string calldata url) private pure returns (bool) {
        bytes memory value = bytes(url);
        bytes memory prefix = bytes("https://api.deps.dev/");
        if (value.length < prefix.length) return false;
        for (uint256 i = 0; i < prefix.length; i++) {
            if (value[i] != prefix[i]) return false;
        }
        return true;
    }
}
