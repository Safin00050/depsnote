// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Attestation} from "./IPrimusZKTLS.sol";

contract MockPrimus {
    bool public reject;

    function setReject(bool value) external {
        reject = value;
    }

    function verifyAttestation(Attestation calldata) external view {
        require(!reject, "bad proof");
    }
}
