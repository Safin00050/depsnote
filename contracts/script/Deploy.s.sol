// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {DepsnoteRegistry} from "../src/DepsnoteRegistry.sol";

contract Deploy is Script {
    function run() external {
        vm.startBroadcast();
        new DepsnoteRegistry(0xCE7cefB3B5A7eB44B59F60327A53c9Ce53B0afdE);
        vm.stopBroadcast();
    }
}
