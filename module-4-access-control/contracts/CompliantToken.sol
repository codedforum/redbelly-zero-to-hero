// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/// @title CompliantToken - a permissioned ERC-20 only VERIFIED wallets may hold.
/// @notice Teaches ACCESS CONTROL: role-based permissions (AccessControl),
///         `onlyRole` guards, and a transfer gate enforced in OpenZeppelin v5's
///         `_update` hook. The `isVerified` allowlist is the portable, self-
///         contained stand-in for Redbelly's native on-chain identity check
///         (Receptor / Access Credential) - see the README for the upgrade path.
contract CompliantToken is ERC20, AccessControl {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant MINTER_ROLE   = keccak256("MINTER_ROLE");

    mapping(address => bool) public isVerified;

    event WalletVerified(address indexed wallet, bool verified);

    constructor(string memory name_, string memory symbol_, address admin)
        ERC20(name_, symbol_)
    {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);   // can manage all roles
        _grantRole(VERIFIER_ROLE, admin);        // can verify wallets
        _grantRole(MINTER_ROLE, admin);          // can mint
        isVerified[admin] = true;                // admin may hold from the start
        emit WalletVerified(admin, true);
    }

    /// @notice A VERIFIER marks a wallet eligible to hold the token.
    /// @dev On Redbelly, replace this manual allowlist with an on-chain query of
    ///      the wallet's Access Credential via Receptor's VCVerifierBase.
    function setVerified(address wallet, bool verified) external onlyRole(VERIFIER_ROLE) {
        isVerified[wallet] = verified;
        emit WalletVerified(wallet, verified);
    }

    /// @notice Only a MINTER may create new units, and only to a verified wallet.
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }

    /// @dev Every mint, transfer, and burn routes through `_update` in OZ v5.
    ///      Enforce verification on both parties (mint => from==0, burn => to==0).
    function _update(address from, address to, uint256 value) internal override {
        if (from != address(0)) require(isVerified[from], "CompliantToken: sender not verified");
        if (to   != address(0)) require(isVerified[to],   "CompliantToken: recipient not verified");
        super._update(from, to, value);
    }
}
