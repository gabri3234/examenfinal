import { getDB } from "../db/mongo";
import { COL_TRAINERS, COL_POKEMONS, COL_OWNED_POKEMONS } from "../utils";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { signToken } from "../auth";

export const startJourney = async (name: string, pass: string) => {
    const db = getDB();
    const exists = await db.collection(COL_TRAINERS).findOne({ name });
    if (exists) throw new Error("Entrenador ya existe");

    const password = await bcrypt.hash(pass, 10);
    const res = await db.collection(COL_TRAINERS).insertOne({ 
        name, 
        password, 
        pokemons: [] 
    });
    return signToken(res.insertedId.toString());
};

export const login = async (name: string, pass: string) => {
    const db = getDB();
    const trainer = await db.collection(COL_TRAINERS).findOne({ name });
    if (!trainer || !(await bcrypt.compare(pass, trainer.password))) throw new Error("Credenciales incorrectas");
    return signToken(trainer._id.toString());
};

export const catchPokemon = async (userId: string, pokemonId: string, nickname?: string) => {
    const db = getDB();
    const trainer = await db.collection(COL_TRAINERS).findOne({ _id: new ObjectId(userId) });
    if (!trainer) throw new Error("Entrenador no encontrado");
    
    const currentPokemons = trainer.pokemons as ObjectId[];
    if (currentPokemons && currentPokemons.length >= 6) {
        throw new Error("Equipo lleno (max 6)");
    }

   const basePokemon = await db.collection(COL_POKEMONS).findOne({ _id: new ObjectId(pokemonId) });
    if (!basePokemon) throw new Error("Pokemon no existe");

    const stats = {
        attack: Math.floor(Math.random() * 100) + 1,
        defense: Math.floor(Math.random() * 100) + 1,
        speed: Math.floor(Math.random() * 100) + 1,
        special: Math.floor(Math.random() * 100) + 1,
        level: Math.floor(Math.random() * 100) + 1,
    };

    const ownedResult = await db.collection(COL_OWNED_POKEMONS).insertOne({
        pokemon: new ObjectId(pokemonId),
        nickname: nickname || basePokemon.name,
        ...stats
    });

    const filter = { _id: new ObjectId(userId) };
    const update: any = { $push: { pokemons: ownedResult.insertedId } };
    
    await db.collection(COL_TRAINERS).updateOne(filter, update);

    return await db.collection(COL_OWNED_POKEMONS).findOne({ _id: ownedResult.insertedId });
};

export const freePokemon = async (userId: string, ownedId: string) => {
    const db = getDB();
    const query: any = { 
        _id: new ObjectId(userId),
        pokemons: new ObjectId(ownedId)
    };
    
    const trainer = await db.collection(COL_TRAINERS).findOne(query);
    if (!trainer) throw new Error("No tienes ese pokemon o no existe");
    const filter = { _id: new ObjectId(userId) };
    const update: any = { $pull: { pokemons: new ObjectId(ownedId) } };
    await db.collection(COL_TRAINERS).updateOne(filter, update);
    await db.collection(COL_OWNED_POKEMONS).deleteOne({ _id: new ObjectId(ownedId) });
    return await db.collection(COL_TRAINERS).findOne({ _id: new ObjectId(userId) });
};