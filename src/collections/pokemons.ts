import { getDB } from "../db/mongo";
import { COL_POKEMONS } from "../utils";
import { ObjectId } from "mongodb";
import { PokemonType } from "../types";

export const createPokemon = async (name: string, description: string, height: number, weight: number, types: PokemonType[]) => {
    const db = getDB();
    const result = await db.collection(COL_POKEMONS).insertOne({
        name, description, height, weight, types
    });
    return await db.collection(COL_POKEMONS).findOne({ _id: result.insertedId });
};

export const getPokemons = async (page: number = 1, size: number = 10) => {
    const db = getDB();
    const skip = (page - 1) * size;
    return await db.collection(COL_POKEMONS).find().skip(skip).limit(size).toArray();
};

export const getPokemonById = async (id: string) => {
    return await getDB().collection(COL_POKEMONS).findOne({ _id: new ObjectId(id) });
};