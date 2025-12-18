import { ObjectId } from "mongodb";

export enum PokemonType {
    NORMAL = "NORMAL",
    FIRE = "FIRE",
    WATER = "WATER",
    ELECTRIC = "ELECTRIC",
    GRASS = "GRASS",
    ICE = "ICE",
    FIGHTING = "FIGHTING",
    POISON = "POISON",
    GROUND = "GROUND",
    FLYING = "FLYING",
    PSYCHIC = "PSYCHIC",
    BUG = "BUG",
    ROCK = "ROCK",
    GHOST = "GHOST",
    DRAGON = "DRAGON"
}

export type Pokemon = {
    _id?: ObjectId;
    name: string;
    description: string;
    height: number;
    weight: number;
    types: PokemonType[];
};

export type OwnedPokemon = {
    _id?: ObjectId;
    pokemon: ObjectId; 
    nickname?: string;
    attack: number;
    defense: number;
    speed: number;
    special: number;
    level: number;
};

export type Trainer = {
    _id?: ObjectId;
    name: string;
    password?: string;
    pokemons: ObjectId[]; 
};