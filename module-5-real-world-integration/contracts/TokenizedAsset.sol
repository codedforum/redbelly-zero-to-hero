// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title TokenizedAsset - an ERC-20 representing a tokenized real-world asset.
/// @notice A standard, audited ERC-20 (OpenZeppelin) with a custom `decimals`,
///         an `assetClass` label, and owner-only minting as the asset pool grows.
///         This is the realistic shape of an RWA token on Redbelly.
contract TokenizedAsset is ERC20, Ownable {
    uint8 private immutable _customDecimals;
    string public assetClass;   // e.g. "US Treasury Bill"

    constructor(
        string memory name_,
        string memory symbol_,
        string memory assetClass_,
        uint8 decimals_,
        uint256 initialUnits
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        _customDecimals = decimals_;
        assetClass = assetClass_;
        _mint(msg.sender, initialUnits * (10 ** uint256(decimals_)));
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    /// @notice Owner mints new units (e.g. when more of the underlying asset is custodied).
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
