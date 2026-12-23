#![no_std]

use soroban_sdk::{contract, contractevent, contractimpl, symbol_short, Env, String, Symbol};

#[contractevent(topics = ["pickup"], data_format = "map")]
pub struct TopicItem {
    #[topic]
    pub item: String,
    pub room: String,
}

#[contractevent(topics = ["pickup"], data_format = "map")]
pub struct ValueItem {
    #[topic]
    pub layout: Symbol,
    #[topic]
    pub room: String,
    pub item: String,
}

#[contract]
pub struct MatineeCaptionsProof;

#[contractimpl]
impl MatineeCaptionsProof {
    pub fn play(env: Env) {
        let room = String::from_str(&env, "Tide Room");
        TopicItem {
            item: String::from_str(&env, "Blue shell"),
            room: room.clone(),
        }
        .publish(&env);

        ValueItem {
            layout: symbol_short!("layout_2"),
            room: room.clone(),
            item: String::from_str(&env, "Amber coin"),
        }
        .publish(&env);

        TopicItem {
            item: String::from_str(&env, "Green glass"),
            room,
        }
        .publish(&env);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{testutils::Events, vec, Address, IntoVal, Map, Val, Vec};

    #[test]
    fn play_emits_both_layouts_in_caption_order() {
        let env = Env::default();
        let contract = env.register(MatineeCaptionsProof, ());
        MatineeCaptionsProofClient::new(&env, &contract).play();

        let room = String::from_str(&env, "Tide Room");
        let pickup = symbol_short!("pickup");
        let mut expected: Vec<(Address, Vec<Val>, Val)> = Vec::new(&env);
        for (name, value_item) in [("Blue shell", false), ("Amber coin", true), ("Green glass", false)] {
            let item = String::from_str(&env, name);
            let mut payload = Map::new(&env);
            let topics = if value_item {
                payload.set(symbol_short!("item"), item);
                vec![&env, pickup.into_val(&env), symbol_short!("layout_2").into_val(&env), room.into_val(&env)]
            } else {
                payload.set(symbol_short!("room"), room.clone());
                vec![&env, pickup.into_val(&env), item.into_val(&env)]
            };
            expected.push_back((contract.clone(), topics, payload.into_val(&env)));
        }
        assert_eq!(env.events().all(), expected);
    }
}
