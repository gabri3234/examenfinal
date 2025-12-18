import { IResolvers } from "@graphql-tools/utils";
import * as pokemonLogic from "../collections/pokemons";
import * as trainerLogic from "../collections/trainers";
import { getDB } from "../db/mongo";
import { COL_POKEMONS, COL_OWNED_POKEMONS } from "../utils";
import { Trainer, OwnedPokemon } from "../types";

export const resolvers: IResolvers = {
    Query: {
        me: async (_, __, { user }) => {
            if (!user) return null;
            return user;
        },
        pokemons: async (_, { page, size }) => {
            return await pokemonLogic.getPokemons(page, size);
        },
        pokemon: async (_, { id }) => {
            return await pokemonLogic.getPokemonById(id);
        }
    },
    Mutation: {
        startJourney: async (_, { name, password }) => {
            return await trainerLogic.startJourney(name, password);
        },
        login: async (_, { name, password }) => {
            return await trainerLogic.login(name, password);
        },
        
        createPokemon: async (_, { name, description, height, weight, types }, { user }) => {
            if(!user) throw new Error("no se puede rey");
            return await pokemonLogic.createPokemon(name, description, height, weight, types);
        },

        catchPokemon: async (_, { pokemonId, nickname }, { user }) => {
            if(!user) throw new Error("no se puede mani");
            return await trainerLogic.catchPokemon(user._id.toString(), pokemonId, nickname);
        },

        freePokemon: async (_, { ownedPokemonId }, { user }) => {
            if(!user) throw new Error("no se puede");
            return await trainerLogic.freePokemon(user._id.toString(), ownedPokemonId);
        }
    },
    
    Trainer: {
        pokemons: async (parent: Trainer) => {
            if (!parent.pokemons || parent.pokemons.length === 0) return [];
            return await getDB().collection(COL_OWNED_POKEMONS)
                .find({ _id: { $in: parent.pokemons } })
                .toArray();
        }
    },
    OwnedPokemon: {
        pokemon: async (parent: OwnedPokemon) => {
            return await getDB().collection(COL_POKEMONS).findOne({ _id: parent.pokemon });
        }
    }
};