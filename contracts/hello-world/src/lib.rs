#![no_std]

use soroban_sdk::{contract, contractimpl, Env, Address, Symbol, IntoVal};

const ENTRIES_KEY: Symbol = Symbol::short("entries");
const POT_KEY: Symbol = Symbol::short("pot");
const LAST_KEY: Symbol = Symbol::short("last");
const TOKEN_KEY: Symbol = Symbol::short("token");
const OWNER_KEY: Symbol = Symbol::short("owner");

#[contract]
pub struct PotRace;

#[contractimpl]
impl PotRace {
    pub fn initialize(e: Env, owner: Address, token_contract: Address) {
        if e.storage().persistent().has(&OWNER_KEY) {
            panic!("already initialized");
        }
        e.storage().persistent().set(&OWNER_KEY, &owner);
        e.storage().persistent().set(&TOKEN_KEY, &token_contract);
        e.storage().persistent().set(&ENTRIES_KEY, &0i128);
        e.storage().persistent().set(&POT_KEY, &0i128);
    }

    pub fn entries(e: Env) -> i128 {
        e.storage().persistent().get(&ENTRIES_KEY).unwrap_or(0i128)
    }

    pub fn pot(e: Env) -> i128 {
        e.storage().persistent().get(&POT_KEY).unwrap_or(0i128)
    }

    pub fn last_person(e: Env) -> Option<Address> {
        e.storage().persistent().get(&LAST_KEY)
    }

    pub fn enter(e: Env, from: Address, amount: i128) {
        assert!(amount > 0, "amount must be positive");

        let token_contract: Address = e.storage().persistent().get(&TOKEN_KEY).expect("token not set");
        let contract_address = e.current_contract_address();

        e.invoke_contract::<()>(
            &token_contract,
            &Symbol::short("transfer_from"),
            (&from, &contract_address, &amount).into_val(&e),
        );

        let mut count: i128 = e.storage().persistent().get(&ENTRIES_KEY).unwrap_or(0i128);
        count += 1;
        let mut pot: i128 = e.storage().persistent().get(&POT_KEY).unwrap_or(0i128);
        pot += amount;
        e.storage().persistent().set(&ENTRIES_KEY, &count);
        e.storage().persistent().set(&POT_KEY, &pot);
        e.storage().persistent().set(&LAST_KEY, &from);

        if count >= 1000 {
            let last: Address = from.clone();
            e.invoke_contract::<()>(
                &token_contract,
                &Symbol::short("transfer"),
                (&contract_address, &last, &pot).into_val(&e),
            );
            e.storage().persistent().set(&ENTRIES_KEY, &0i128);
            e.storage().persistent().set(&POT_KEY, &0i128);
            e.storage().persistent().remove(&LAST_KEY);
        }
    }

    pub fn set_token(e: Env, admin: Address, new_token: Address) {
        let owner: Address = e.storage().persistent().get(&OWNER_KEY).expect("not initialized");
        admin.require_auth();
        assert!(owner == admin, "only owner can change token");
        e.storage().persistent().set(&TOKEN_KEY, &new_token);
    }
}
