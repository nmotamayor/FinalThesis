// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Identity {
    address public owner;

    event KeyAdded(address indexed key);
    event KeyRemoved(address indexed key);

    mapping(address => bool) public keys;

    constructor() {
        owner = msg.sender;
        keys[msg.sender] = true;
        emit KeyAdded(msg.sender);
    }

    modifier onlyOwner() {
        require(keys[msg.sender], "Not authorized");
        _;
    }

    function addKey(address _key) public onlyOwner {
        keys[_key] = true;
        emit KeyAdded(_key);
    }

    function removeKey(address _key) public onlyOwner {
        keys[_key] = false;
        emit KeyRemoved(_key);
    }

    function hasKey(address _key) public view returns (bool) {
        return keys[_key];
    }
}
