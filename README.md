# 🏆 Pot Race: The Last Man Standing Lottery

---

## 📝 Project Description

The **Pot Race** is a simple, decentralized, **last-person-in-wins** lottery built on Soroban.

Participants enter the race by depositing a specific token amount. All deposits are aggregated into the **Pot**. The core mechanic is triggered when a predefined **Entry Limit** (set to 1000 in the original design, or 10 in the simplified example) is reached. The user who makes the final, winning entry (the **Last Person**) instantly wins the entire accumulated Pot. The contract then automatically transfers the Pot to the winner and resets the race parameters to zero, immediately starting a new round.

---

## 💡 Project Vision

To create a **highly engaging and fully on-chain game** that is simple, transparent, and provably fair. The game's design leverages the thrill of competition and the possibility of "sniping" the last entry. The ultimate goal is to demonstrate a robust, secure, and gas-efficient gaming primitive using the Soroban SDK.

---

## ✨ Key Features

* **Decentralized Entry (`enter`):** Any user can participate by approving and then transferring tokens to the contract address.
* **Last-In-Wins Mechanic:** The contract tracks the `LAST_KEY` (the address of the most recent entrant). This address is the sole potential winner for the current round.
* **Automated Payout:** Upon reaching the `ENTRY_LIMIT`, the total `POT_KEY` value is automatically transferred to the `LAST_KEY` via a cross-contract call to the designated token contract.
* **Automatic Reset:** The contract automatically resets the entry count (`ENTRIES_KEY`) and pot value (`POT_KEY`) to `0` after the payout, initiating a new round without any manual intervention.
* **Token Agnostic:** The contract utilizes a configurable token contract address, making it compatible with any Soroban-based token.
* **Read Functions:** Simple, view-only functions (`entries`, `pot`) allow users to query the current state of the race at any time.

---

## 🚀 Future Scope

* **Variable Entry Limit and Fee:** Allow the contract owner to dynamically adjust the entry limit and introduce a small percentage-based fee on entries to support a development or community treasury.
* **Referral System:** Implement a mechanism to reward users who successfully refer new participants to the race, driving community growth.
* **Anti-Bot Measures:** Integrate a modest time-delay or a check on recent transaction history to mitigate bot-driven "sniping" of the winning slot, encouraging fairer, wider participation.
* **Multiple Pots:** Extend the contract logic to manage multiple concurrent races with different tokens or entry conditions.

## Contract

### Contract Id: CBF5OXEFG5AKZDUWFSJ4MADBWEWIYXWC3HWDNYUKADSEEWWPZVTOBWML
<img width="1917" height="864" alt="image" src="https://github.com/user-attachments/assets/db0a6a92-39ce-498b-a7a8-6c357df78196" />

