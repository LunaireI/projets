import { 
    Level,
    Tour,
} from "./class.ts";
import configurationsNiveaux from "./data/level.json";
import joueursDeBase from "./data/player.json";

import {
    ConfigurationNiveau,
    Point
} from './type.ts'

const canvas = document.createElement("canvas");
canvas.id = "plateau-canvas";
canvas.width = 800;
canvas.height = 600;
document.querySelector("#plateau")!.appendChild(canvas);

const ctx = canvas.getContext("2d")!;
const colonnes = 8;
const lignes = 6;
const largeurCase = canvas.width / colonnes;
const hauteurCase = canvas.height / lignes;
let grilleView = false;
let pause = false;
let partieCommencee = false;

type ProfilJoueur = {
    name: string;
    gold: number;
    level: number;
    score: number;
};

const CLE_JOUEURS = "tower-defense-joueurs";
const profilsParDefaut = joueursDeBase as ProfilJoueur[];

function chargerProfils(): ProfilJoueur[] {
    try {
        const sauvegarde = localStorage.getItem(CLE_JOUEURS);
        if (sauvegarde) {
            const profilsSauvegardes = JSON.parse(sauvegarde) as ProfilJoueur[];
            const profils = profilsParDefaut.map(profil => ({ ...profil }));

            for (const profil of profilsSauvegardes) {
                const index = profils.findIndex(
                    existant => existant.name.toLowerCase() === profil.name.toLowerCase(),
                );
                if (index >= 0) profils[index] = profil;
                else profils.push(profil);
            }
            return profils;
        }
    } catch (error) {
        console.warn("Impossible de lire la sauvegarde locale des joueurs.", error);
    }

    return profilsParDefaut.map(profil => ({ ...profil }));
}

let joueurs = chargerProfils();
let joueurActif: ProfilJoueur | null = null;

const chemin: Point[] = [
    { x: 0, y: 150 },
    { x: 250, y: 150 },
    { x: 250, y: 450 },
    { x: 550, y: 450 },
    { x: 550, y: 250 },
    { x: 800, y: 250 },
];

const Levels: Level[] = [
    new Level(configurationsNiveaux.level_1 as ConfigurationNiveau, chemin),
    new Level(configurationsNiveaux.level_2 as ConfigurationNiveau, chemin),
];

let currentLevel = 0;

function afficherClassement(): void {
    const liste = document.getElementById("leaderboard-list");
    if (!liste) return;

    liste.replaceChildren();
    const classement = joueurs
        .filter(profil => profil.name.toLowerCase() !== "dev")
        .sort((a, b) => b.level - a.level || b.score - a.score || b.gold - a.gold)
        .slice(0, 10);

    if (classement.length === 0) {
        const ligne = document.createElement("li");
        ligne.textContent = "Aucun joueur pour le moment";
        liste.appendChild(ligne);
        return;
    }

    classement.forEach((profil, index) => {
        const ligne = document.createElement("li");
        const nom = document.createElement("span");
        const progression = document.createElement("span");
        nom.textContent = `${index + 1}. ${profil.name}`;
        progression.textContent = `Niveau ${profil.level} · ${profil.gold} or`;
        ligne.append(nom, progression);
        liste.appendChild(ligne);
    });
}

function sauvegarderJoueurs(): void {
    try {
        localStorage.setItem(CLE_JOUEURS, JSON.stringify(joueurs));
    } catch (error) {
        console.warn("Impossible de sauvegarder les joueurs dans ce navigateur.", error);
    }
    afficherClassement();
}

function sauvegarderProgression(): void {
    if (!joueurActif) return;
    const niveau = Levels[currentLevel];
    joueurActif.level = niveau.index;
    joueurActif.gold = niveau.gold;
    joueurActif.score = Math.max(joueurActif.score, (niveau.index - 1) * 1000 + niveau.gold);
    sauvegarderJoueurs();
}


function update(dt: number): void {
    Levels[currentLevel].update(dt);
}

function draw(): void {
    // herbe
    ctx.fillStyle = "#7ec850";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // chemin
    ctx.strokeStyle = "#d9a877";
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(chemin[0].x, chemin[0].y);
    for (const p of chemin.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();

    // Grille de 100 × 100 px par case.
    if (grilleView) {
        ctx.strokeStyle = "rgba(15, 23, 42, 0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let colonne = 0; colonne <= colonnes; colonne++) {
            const x = colonne * largeurCase;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
        }
        for (let ligne = 0; ligne <= lignes; ligne++) {
            const y = ligne * hauteurCase;
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
        }
        ctx.stroke();
    }

    // ennemi
    Levels[currentLevel].ennemies.forEach(ennemi => {
        ennemi.draw(ctx);
    })

    Levels[currentLevel].tours.forEach(tour => {
        tour.draw(ctx);
    });

}

canvas.addEventListener("click", (event) => {
    if (Levels[currentLevel].tours.length >= Levels[currentLevel].toursMax) {
        return;
    }

    const bounds = canvas.getBoundingClientRect();
    const positionX = event.clientX - bounds.left;
    const positionY = event.clientY - bounds.top;

    // Ignore les clics éventuels en dehors de la surface du canvas.
    if (positionX < 0 || positionY < 0 || positionX >= bounds.width || positionY >= bounds.height) {
        return;
    }

    // Transforme les pixels CSS du clic en coordonnées réelles du canvas.
    const canvasX = positionX * (canvas.width / bounds.width);
    const canvasY = positionY * (canvas.height / bounds.height);
    const colonne = Math.floor(canvasX / largeurCase);
    const ligne = Math.floor(canvasY / hauteurCase);

    // Place la tour au centre de la case sélectionnée.
    const x = (colonne + 0.5) * largeurCase;
    const y = (ligne + 0.5) * hauteurCase;

    Levels[currentLevel].tours.push(new Tour(x, y, 10));
});

document.getElementById("grille")!.addEventListener("click", () => {
    grilleView = !grilleView;
    draw();
});

document.getElementById("pause")!.addEventListener("click", () => {
    pause = !pause;
});

document.getElementById("vague")!.addEventListener("click", () => {
    if (Levels[currentLevel].ennemies.length === 0 && currentLevel < Levels.length - 1) {
        currentLevel++;
        Levels[currentLevel].launch();
        sauvegarderProgression();
    }
});

const formulaireDepart = document.getElementById("start-form") as HTMLFormElement;
const champNom = document.getElementById("player-name") as HTMLInputElement;
const messageErreur = document.getElementById("start-error")!;
const ecranAccueil = document.getElementById("start-screen")!;
const ecranJeu = document.getElementById("game-screen")!;
const joueurElement = document.getElementById("player-display")!;

afficherClassement();

formulaireDepart.addEventListener("submit", event => {
    event.preventDefault();
    const nom = champNom.value.trim().slice(0, 20);

    if (!nom) {
        messageErreur.textContent = "Saisis un nom de joueur pour commencer.";
        messageErreur.hidden = false;
        return;
    }

    joueurActif = joueurs.find(profil => profil.name.toLowerCase() === nom.toLowerCase()) ?? null;
    if (!joueurActif) {
        const profilDev = joueurs.find(profil => profil.name === "dev") ?? profilsParDefaut[0];
        joueurActif = {
            name: nom,
            gold: profilDev?.gold ?? 100,
            level: profilDev?.level ?? 1,
            score: 0,
        };
        joueurs.push(joueurActif);
    }

    const niveauSauvegarde = Levels.findIndex(niveau => niveau.index === joueurActif!.level);
    currentLevel = niveauSauvegarde >= 0 ? niveauSauvegarde : 0;
    Levels[currentLevel].gold = joueurActif.gold;
    Levels[currentLevel].launch();
    partieCommencee = true;

    joueurElement.textContent = joueurActif.name;
    messageErreur.hidden = true;
    ecranAccueil.hidden = true;
    ecranJeu.hidden = false;
    sauvegarderProgression();
    actualiserInterface();
    draw();
});

let avant = performance.now();

const levelElement = document.getElementById("level")!;
const ennemisElement = document.getElementById("ennemis")!;
const orElement = document.getElementById("or")!;
const vieElement = document.getElementById("vies")!;


function actualiserInterface(): void {
    const niveau = Levels[currentLevel];
    levelElement.textContent = String(niveau.index);
    ennemisElement.textContent = String(niveau.ennemies.length);
    orElement.textContent = String(niveau.gold);
    vieElement.textContent = String(niveau.heart);
}

function boucleJeu(maintenant: number): void {

    const dt = (maintenant - avant) / 1000;

    avant = maintenant;

    if (partieCommencee && !pause) {
        update(dt);
        actualiserInterface();
        draw();
    }

    requestAnimationFrame(boucleJeu);
}

requestAnimationFrame(boucleJeu);