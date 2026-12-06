import {
    CaracteristiquesEnnemi,
    ConfigurationNiveau,
    ConfigurationVague,
    Point,
    TypeEnnemi
} from './type.ts'

import enemyTypes from "./data/ennemies.json";

const CARACTERISTIQUES_ENNEMIS = enemyTypes as Record<TypeEnnemi, CaracteristiquesEnnemi>;

export class ElementGraphique {
    x: number;
    y: number;
    dx: number;
    dy: number;

    constructor(x: number, y: number, dx: number, dy: number) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
    }

    update(dt: number): void {
        this.x += this.dx * dt;
        this.y += this.dy * dt;
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = "crimson";
        ctx.fillRect(this.x, this.y, 20, 20);
    }
}

export class Ennemi extends ElementGraphique {
    chemin: Point[];
    vitesse: number;
    pv: number;
    pvMax: number;
    recompenseOr: number;
    couleur: string;
    rayon: number;
    cible: number = 1;

    constructor(chemin: Point[], type: TypeEnnemi = "standard") {
        const caracteristiques = CARACTERISTIQUES_ENNEMIS[type];
        super(chemin[0].x, chemin[0].y, 0, 0);
        this.chemin = chemin;
        this.vitesse = caracteristiques.speed;
        this.pv = caracteristiques.pv;
        this.pvMax = caracteristiques.pv;
        this.recompenseOr = caracteristiques.gold;
        this.couleur = caracteristiques.couleur;
        this.rayon = caracteristiques.rayon;
    }

    update(dt: number): void {
        if (this.estArrive()) return;

        const but = this.chemin[this.cible];
        const distX = but.x - this.x;
        const distY = but.y - this.y;
        const distance = Math.hypot(distX, distY);

        if (distance <= this.vitesse * dt) {
            this.x = but.x;
            this.y = but.y;
            this.cible++;
        } else {
            this.dx = (distX / distance) * this.vitesse;
            this.dy = (distY / distance) * this.vitesse;
            super.update(dt); // le parent fait avancer
        }
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.couleur;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.rayon, 0, Math.PI * 2);
        ctx.fill();

        const largeurBarre = 26;
        const hauteurBarre = 4;
        const ratioPv = Math.max(0, Math.min(1, this.pv / this.pvMax));

        ctx.fillStyle = "#334155";
        ctx.fillRect(this.x - largeurBarre / 2, this.y - 21, largeurBarre, hauteurBarre);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(this.x - largeurBarre / 2, this.y - 21, largeurBarre * ratioPv, hauteurBarre);
    }

    estArrive(): boolean {
        return this.cible >= this.chemin.length;
    }

    distanceParcourue(): number {
        let distance = 0;
        const segmentsParcourus = Math.min(this.cible - 1, this.chemin.length - 1);

        for (let i = 0; i < segmentsParcourus; i++) {
            distance += Math.hypot(
                this.chemin[i + 1].x - this.chemin[i].x,
                this.chemin[i + 1].y - this.chemin[i].y,
            );
        }

        if (!this.estArrive()) {
            const depart = this.chemin[this.cible - 1];
            distance += Math.hypot(this.x - depart.x, this.y - depart.y);
        }

        return distance;
    }
}

export class Tour extends ElementGraphique {

    power: number;
    private tempsDepuisTir: number;
    private readonly intervalleTir: number;

    constructor(x: number, y: number, power: number) {
        super(x, y, 0, 0);
        this.power = power;
        this.tempsDepuisTir = 0;
        this.intervalleTir = 1;
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = "#8B5A2B";
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();
    }

    updateAttaque(dt: number, ennemis: Ennemi[], largeurCase: number, hauteurCase: number): void {
        const colonneTour = Math.floor(this.x / largeurCase);
        const ligneTour = Math.floor(this.y / hauteurCase);
        const ciblesEnPortee = ennemis.filter(ennemi => {
            if (ennemi.pv <= 0) return false;

            const colonneEnnemi = Math.floor(ennemi.x / largeurCase);
            const ligneEnnemi = Math.floor(ennemi.y / hauteurCase);
            const ecartColonnes = Math.abs(colonneTour - colonneEnnemi);
            const ecartLignes = Math.abs(ligneTour - ligneEnnemi);

            // Portée de base : les 8 cases voisines, sans la case de la tour.
            return (ecartColonnes > 0 || ecartLignes > 0)
                && ecartColonnes <= 1
                && ecartLignes <= 1;
        });

        if (ciblesEnPortee.length === 0) {
            this.tempsDepuisTir = 0;
            return;
        }

        this.tempsDepuisTir += dt;
        while (this.tempsDepuisTir >= this.intervalleTir) {
            this.tempsDepuisTir -= this.intervalleTir;

            const cible = ciblesEnPortee.reduce((plusAvance, ennemi) =>
                ennemi.distanceParcourue() > plusAvance.distanceParcourue() ? ennemi : plusAvance,
            );
            cible.pv = Math.max(0, cible.pv - this.power);

            const indexCible = ciblesEnPortee.indexOf(cible);
            ciblesEnPortee.splice(indexCible, 1);
            if (ciblesEnPortee.length === 0) break;
        }
    }
}

export class Level {

    index: number;
    heart: number;
    ennemies: Ennemi[];
    chemin: Point[];
    tours: Tour[];
    toursMax: number;
    gold: number;
    win: boolean;
    private started: boolean;
    private tempsDepuisApparition: number;
    private nombreEnnemisLances: number;
    private readonly vagues: ConfigurationVague[];
    private indexVague: number;
    private tempsEntreVagues: number;

    constructor(configuration: ConfigurationNiveau, chemin: Point[]) {
        this.index = configuration.index;
        this.ennemies = [];
        this.heart = configuration.vies;
        this.chemin = chemin;
        this.tours = [];
        this.toursMax = configuration.toursMax;
        this.gold = configuration.orInitial;
        this.win = false;
        this.started = false;
        this.tempsDepuisApparition = 0;
        this.nombreEnnemisLances = 0;
        this.indexVague = 0;
        this.tempsEntreVagues = 0;

        this.vagues = configuration.vagues ?? [{
            nombreEnnemis: configuration.nombreEnnemis ?? 0,
            delaiApparition: configuration.delaiApparition ?? 1,
            typesEnnemis: configuration.typesEnnemis?.length
                ? configuration.typesEnnemis
                : ["standard"],
        }];
    }

    private creerEnnemi(): Ennemi {
        const vague = this.vagues[this.indexVague];
        const types = vague.typesEnnemis.length > 0 ? vague.typesEnnemis : ["standard"];
        const type = types[this.nombreEnnemisLances % types.length] as TypeEnnemi;
        return new Ennemi(this.chemin, type);
    }

    private get vagueCourante(): ConfigurationVague | undefined {
        return this.vagues[this.indexVague];
    }

    private get vagueTerminee(): boolean {
        const vague = this.vagueCourante;
        return !vague || (this.nombreEnnemisLances >= vague.nombreEnnemis && this.ennemies.length === 0);
    }

    private commencerVagueSuivante(): void {
        this.indexVague++;
        this.nombreEnnemisLances = 0;
        this.tempsDepuisApparition = 0;
        this.tempsEntreVagues = 0;

        if (this.indexVague >= this.vagues.length) {
            this.win = true;
        } else {
            this.lancerEnnemi();
        }
    }

    private lancerEnnemi(): void {
        const vague = this.vagueCourante;
        if (!vague || this.nombreEnnemisLances >= vague.nombreEnnemis) return;

        this.ennemies.push(this.creerEnnemi());
        this.nombreEnnemisLances++;
    }

    public launch(): void {
        if (this.started) return;

        this.started = true;
        this.lancerEnnemi();
    }

    public update(dt: number): void {
        if (!this.started) return;

        const vague = this.vagueCourante;
        if (!vague) return;

        if (this.vagueTerminee) {
            this.tempsEntreVagues += dt;
            if (this.tempsEntreVagues >= 2) this.commencerVagueSuivante();
        } else if (this.nombreEnnemisLances < vague.nombreEnnemis) {
            this.tempsDepuisApparition += dt;

            if (this.tempsDepuisApparition >= vague.delaiApparition) {
                this.tempsDepuisApparition -= vague.delaiApparition;
                this.lancerEnnemi();
            }
        }

        for (const ennemi of [...this.ennemies]) {
            ennemi.update(dt);

            if (ennemi.estArrive()) {
                this.heart = Math.max(0, this.heart - ennemi.pv);
                this.ennemies = this.ennemies.filter(e => e !== ennemi);
            }
        }

        this.tours.forEach(tour => tour.updateAttaque(dt, this.ennemies, 100, 100));
        this.ennemies = this.ennemies.filter(ennemi => ennemi.pv > 0);

        if (this.indexVague === this.vagues.length - 1 && this.vagueTerminee) {
            this.win = true;
        }
    }

}