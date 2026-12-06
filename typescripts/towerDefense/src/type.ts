import enemyTypes from "./data/ennemies.json";

export type Point = { x: number; y: number };

export type TypeEnnemi = keyof typeof enemyTypes;

export type ConfigurationVague = {
    nombreEnnemis: number;
    delaiApparition: number;
    typesEnnemis: TypeEnnemi[];
};

export type ConfigurationNiveau = {
    index: number;
    vies: number;
    toursMax: number;
    orInitial: number;
    nombreEnnemis?: number;
    delaiApparition?: number;
    typesEnnemis?: TypeEnnemi[];
    vagues?: ConfigurationVague[];
};

export type CaracteristiquesEnnemi = {
    pv: number;
    speed: number;
    gold: number;
    couleur: string;
    rayon: number;
};