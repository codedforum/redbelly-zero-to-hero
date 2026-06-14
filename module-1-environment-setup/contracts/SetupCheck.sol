// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title SetupCheck - confirms your Redbelly dev environment works end to end.
/// @notice The smallest possible contract. If this deploys to Redbelly Testnet,
///         your tools, wallet, access credential, network, and funds are all correct.
contract SetupCheck {
    address public immutable deployer;
    uint256 public immutable deployedAt;

    constructor() {
        deployer = msg.sender;
        deployedAt = block.timestamp;
    }

    function ready() external pure returns (string memory) {
        return "Your Redbelly environment is set up correctly.";
    }
}
