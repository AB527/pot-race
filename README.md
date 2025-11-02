Project Title
Pot Race: The Last Man Standing Lottery

📝 Project Description
The Pot Race is a simple, decentralized, last-person-in-wins lottery built on Soroban. Participants enter the race by depositing a specific token amount. The total deposit forms the Pot. The core mechanic is that once a predefined Entry Limit (e.g., 1000 entries) is reached, the person who made the final entry (the Last Person) wins the entire accumulated Pot. The Pot is immediately transferred to the winner, and the race is reset to begin a new round.

💡 Project Vision
To create a highly engaging and fully on-chain game that is simple, transparent, and provably fair. The game design drives consistent participation by leveraging the thrill of potentially being the last entrant. The vision is to demonstrate a robust, secure, and gas-efficient gaming primitive using the Soroban SDK.

✨ Key Features
Decentralized Entry (enter): Anyone can participate by transferring tokens to the contract.

Last-In-Wins Mechanic: The contract tracks the LAST_KEY (the address of the most recent entrant). This address is the only potential winner for the current round.

Automated Payout: Upon reaching the ENTRY_LIMIT, the total POT_KEY value is automatically transferred to the LAST_KEY via an atomic cross-contract call (transfer) to the designated token contract.

Automatic Reset: Immediately following the payout, the entry count and pot value are reset to 0, initiating a new round without manual intervention.

Token Agnostic: Utilizes a configurable token contract (TOKEN_KEY) for deposits and payouts, making it compatible with any Soroban-based token.

Read Functions: Simple functions (entries, pot) allow users to query the current state of the race.

🚀 Future Scope
Variable Entry Limit/Pot Split: Allow the contract owner or community to set a variable entry limit and potentially split the pot (e.g., 90% to the last person, 10% to a community treasury).

Referral System: Implement a referral mechanism to reward users who successfully onboard new participants.

Anti-Bot/Fairness Measures: Introduce a small time-delay or a random number element to make "sniping" the last slot more challenging, promoting wider participation over bot-driven competition.

Fee Mechanism: Introduce a small fee on the entry amount to sustain development, or to be transferred to a general fund.

Multi-Pot System: Allow multiple concurrent races with different entry limits or token types.