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

    function testRecordsFieldsFromTheSignedData() public {
        Attestation memory attestation = _attestation(
            "https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.20",
            "{\"advisoryKeys\":\"[{\\\"id\\\":\\\"GHSA-1\\\"},{\\\"id\\\":\\\"GHSA-2\\\"},{\\\"id\\\":\\\"GHSA-3\\\"},{\\\"id\\\":\\\"GHSA-4\\\"}]\",\"name\":\"lodash\",\"system\":\"NPM\",\"version\":\"4.17.20\"}"
        );
        bytes32 id = registry.record(attestation, "lodash", "4.17.20");
        (
            string memory system,
            string memory name,
            string memory version,
            uint32 advisoryCount,
            uint64 attestedAt,
            address attester,
            address recorder
        ) = registry.notes(id);

        assertEq(system, "NPM");
        assertEq(name, "lodash");
        assertEq(version, "4.17.20");
        assertEq(advisoryCount, 4);
        assertEq(attestedAt, 1710000000);
        assertEq(attester, address(0xA11CE));
        assertEq(recorder, address(this));
    }

    function testReadsALivePrimusDataBlob() public {
        Attestation memory attestation = _attestation(
            "https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.20",
            "{\"advisoryKeys\":\"[{\\\"id\\\":\\\"GHSA-29mw-wpgm-hmr9\\\"},{\\\"id\\\":\\\"GHSA-35jh-r3h4-6jhm\\\"},{\\\"id\\\":\\\"GHSA-r5fr-rjxr-66jc\\\"},{\\\"id\\\":\\\"GHSA-xxjr-mmjv-4gpg\\\"}]\",\"isDeprecated\":\"false\",\"licenses\":\"[\\\"MIT\\\"]\",\"name\":\"lodash\",\"system\":\"NPM\",\"version\":\"4.17.20\"}"
        );
        bytes32 id = registry.record(attestation, "lodash", "4.17.20");
        (,,, uint32 advisoryCount,,,) = registry.notes(id);
        assertEq(advisoryCount, 4);
    }

    function testRejectsCallerFieldsThatAreNotInTheProof() public {
        Attestation memory attestation = _attestation(
            "https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.20",
            "{\"advisoryKeys\":\"[]\",\"name\":\"lodash\",\"system\":\"NPM\",\"version\":\"4.17.20\"}"
        );
        vm.expectRevert(DepsnoteRegistry.FieldMismatch.selector);
        registry.record(attestation, "lodash", "4.17.21");
    }

    function testRecordsTheMatchingPackageFromABatchProof() public {
        Attestation memory attestation = _attestation(
            "[{\"url\":\"https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.20\"}]",
            "{\"p0.advisoryKeys\":\"[]\",\"p0.name\":\"ms\",\"p0.system\":\"NPM\",\"p0.version\":\"2.1.3\",\"p1.advisoryKeys\":\"[{\\\"id\\\":\\\"GHSA-1\\\"}]\",\"p1.name\":\"lodash\",\"p1.system\":\"NPM\",\"p1.version\":\"4.17.20\"}"
        );
        bytes32 id = registry.record(attestation, "lodash", "4.17.20");
        (, string memory name, string memory version, uint32 advisoryCount,,,) = registry.notes(id);
        assertEq(name, "lodash");
        assertEq(version, "4.17.20");
        assertEq(advisoryCount, 1);
    }

    function testRejectsAForeignHost() public {
        Attestation memory attestation = _attestation(
            "https://example.com/lodash",
            "{\"advisoryKeys\":\"[]\",\"name\":\"lodash\",\"system\":\"NPM\",\"version\":\"4.17.20\"}"
        );
        vm.expectRevert(DepsnoteRegistry.BadUrl.selector);
        registry.record(attestation, "lodash", "4.17.20");
    }

    function testRejectsAFailedPrimusCheck() public {
        primus.setReject(true);
        Attestation memory attestation = _attestation(
            "https://api.deps.dev/v3/systems/npm/packages/ms/versions/2.1.3",
            "{\"advisoryKeys\":\"[]\",\"name\":\"ms\",\"system\":\"NPM\",\"version\":\"2.1.3\"}"
        );
        vm.expectRevert(bytes("bad proof"));
        registry.record(attestation, "ms", "2.1.3");
    }

    function _attestation(string memory url, string memory data) private pure returns (Attestation memory attestation) {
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
            data: data,
            attConditions: "[]",
            timestamp: 1710000000,
            additionParams: "",
            attestors: attestors,
            signatures: signatures
        });
    }
}
