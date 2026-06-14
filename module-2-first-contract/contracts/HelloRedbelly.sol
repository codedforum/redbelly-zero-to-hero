// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title HelloRedbelly - your first smart contract on Redbelly Network
/// @notice A minimal contract that stores a greeting anyone can read and update.
///         Used in Module 2 to teach the full deploy-to-testnet workflow.
contract HelloRedbelly {
    string private greeting;
    address public immutable deployer;

    event GreetingChanged(address indexed by, string newGreeting);

    constructor(string memory initialGreeting) {
        greeting = initialGreeting;
        deployer = msg.sender;
        emit GreetingChanged(msg.sender, initialGreeting);
    }

    /// @notice Read the current greeting (free - it is a `view` call).
    function greet() external view returns (string memory) {
        return greeting;
    }

    /// @notice Update the greeting (costs gas - it writes state).
    function setGreeting(string calldata newGreeting) external {
        greeting = newGreeting;
        emit GreetingChanged(msg.sender, newGreeting);
    }
}
