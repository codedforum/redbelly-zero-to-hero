// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title AssetRegistry - an on-chain registry of assets.
/// @notice Teaches Solidity STATE: structs, mappings, dynamic arrays, events,
///         require checks, and the difference between `storage` and `memory`.
///         It also primes the real-world-asset theme used in Module 5.
contract AssetRegistry {
    /// @dev A record. `exists` lets us tell a real entry from a zero-default one.
    struct Asset {
        uint256 id;
        string name;
        uint256 valueUsd;        // declared value, whole US dollars
        address registeredBy;
        uint256 registeredAt;
        bool exists;
    }

    uint256 public nextId = 1;               // simple auto-incrementing id
    mapping(uint256 => Asset) private _assets;   // id  => Asset (key/value storage)
    uint256[] private _ids;                  // keeps an iterable list of ids

    event AssetRegistered(uint256 indexed id, string name, uint256 valueUsd, address indexed by);
    event AssetValueUpdated(uint256 indexed id, uint256 oldValueUsd, uint256 newValueUsd);

    /// @notice Register a new asset. Returns its new id.
    function registerAsset(string calldata name, uint256 valueUsd) external returns (uint256 id) {
        require(bytes(name).length > 0, "AssetRegistry: empty name");
        id = nextId++;
        // writing to storage - this is what costs gas
        _assets[id] = Asset(id, name, valueUsd, msg.sender, block.timestamp, true);
        _ids.push(id);
        emit AssetRegistered(id, name, valueUsd, msg.sender);
    }

    /// @notice Update an asset's declared value.
    function updateValue(uint256 id, uint256 newValueUsd) external {
        Asset storage a = _assets[id];           // `storage` = a live reference
        require(a.exists, "AssetRegistry: unknown id");
        uint256 old = a.valueUsd;
        a.valueUsd = newValueUsd;                 // mutates state in place
        emit AssetValueUpdated(id, old, newValueUsd);
    }

    /// @notice Read one asset (free - it is a view).
    function getAsset(uint256 id) external view returns (Asset memory) {
        require(_assets[id].exists, "AssetRegistry: unknown id");
        return _assets[id];                       // returns a `memory` copy
    }

    /// @notice How many assets are registered.
    function totalAssets() external view returns (uint256) {
        return _ids.length;
    }

    /// @notice All registered ids (handy for front ends).
    function allIds() external view returns (uint256[] memory) {
        return _ids;
    }
}
