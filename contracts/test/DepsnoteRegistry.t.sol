// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {DepsnoteRegistry} from "../src/DepsnoteRegistry.sol";
import {MockPrimus} from "../src/MockPrimus.sol";
import {
    Attestation,
    AttNetworkRequest,
    AttNetworkResponseResolve,
    Attestor
} from "../src/IPrimusZKTLS.sol";

contract DepsnoteRegistryTest is Test {
    MockPrimus primus;
    DepsnoteRegistry registry;

    function setUp() public {
        primus = new MockPrimus();
        registry = new DepsnoteRegistry(address(primus));
    }

    function testRecordsADepsDevProof() public {
        Attestation memory attestation = _attestation("https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.20");
        bytes32 id = registry.record(attestation, "npm", "lodash", "4.17.20", 4);
        (
            string memory system,
            string memory name,
            string memory version,
            uint32 advisoryCount,
            uint64 attestedAt,
            address attester,
            address recorder
        ) = registry.notes(id);

        assertEq(system, "npm");
        assertEq(name, "lodash");
        assertEq(version, "4.17.20");
        assertEq(advisoryCount, 4);
        assertEq(attestedAt, 1710000000);
        assertEq(attester, address(0xA11CE));
        assertEq(recorder, address(this));
    }

    function testRejectsAForeignHost() public {
        Attestation memory attestation = _attestation("https://example.com/lodash");
        vm.expectRevert(DepsnoteRegistry.BadUrl.selector);
        registry.record(attestation, "npm", "lodash", "4.17.20", 4);
    }

    function testRejectsAFailedPrimusCheck() public {
        primus.setReject(true);
        Attestation memory attestation = _attestation("https://api.deps.dev/v3/systems/npm/packages/ms/versions/2.1.3");
        vm.expectRevert(bytes("bad proof"));
        registry.record(attestation, "npm", "ms", "2.1.3", 0);
    }

    function _attestation(string memory url) private pure returns (Attestation memory attestation) {
        AttNetworkResponseResolve[] memory resolves = new AttNetworkResponseResolve[](1);
        resolves[0] = AttNetworkResponseResolve({
            keyName: "name",
            parseType: "json",
            parsePath: "$.versionKey.name"
        });
        Attestor[] memory attestors = new Attestor[](1);
        attestors[0] = Attestor({attestorAddr: address(0xA11CE), url: "https://primuslabs.xyz"});
        bytes[] memory signatures = new bytes[](1);
        signatures[0] = hex"11";
        attestation = Attestation({
            recipient: address(0),
            request: AttNetworkRequest({url: url, header: "", method: "GET", body: ""}),
            reponseResolve: resolves,
            data: "{\"name\":\"lodash\"}",
            attConditions: "[]",
            timestamp: 1710000000,
            additionParams: "",
            attestors: attestors,
            signatures: signatures
        });
    }
}
