let planningParDate = {};
let dateCliquee = '';
let dateAffichee = new Date();
let jourAffiche = new Date();
let heureCliquee = '';
let rdvParDate = {};
let musiqueLancee = false;
let secondesRestantes = 0;
let chronoInterval = null;
const supabaseUrl = 'https://fqjdkxwbwdxptqkbnjuj.supabase.co';
const supabaseCle = 'sb_publishable_1xjEHeY97G8VQ7TWUhZGJg_7UtQQqUw';
const db = window.supabase.createClient(supabaseUrl, supabaseCle, {
    auth: {persistSession: false}
});


function changerEcran(idEcran, boutonClique) {
    //cache tous les écrans
    const tousLesEcrans = document.querySelectorAll('.ecran');
    tousLesEcrans.forEach(ecran => ecran.classList.remove('actif'));
    //enlève la couleur orange de tous les boutons ?
    const tousLesBoutons = document.querySelectorAll('.nav-btn');
    tousLesBoutons.forEach(btn => btn.classList.remove('actif'));
    // affiche le bon ecran et colore le bon bouton
    document.getElementById(idEcran).classList.add('actif');
    boutonClique.classList.add('actif');
}

let xp = 0;
let niveau = 1;
let pieces = 0;

function gagnerXP(points, gainPieces = 10) {
    xp= xp + points;
    pieces = Math.max(0, pieces + gainPieces);

    if (points > 0) {
        pieces = pieces + gainPieces;
    }
    if (xp >= 100) {
        niveau = niveau + 1;
        xp = xp - 100;
        pieces = pieces + 20;
        alert('Bravo ! Tu passes au niveau supérieur (+ 20 pièces bonus) !')
    } else if (xp < 0) {
        if (niveau > 1) {
            niveau = niveau - 1;
            xp = 100 + xp;
        } else {
            xp = 0;
        }
    }
    document.getElementById('texte-niveau').textContent = niveau;
    document.getElementById('texte-xp').textContent = xp;
    document.getElementById('barre-remplissage').style.width = xp + '%';
    document.getElementById('texte-pieces').textContent = pieces;
    sauvegarderTout();
}

function ObtenirRecompense(nomCadeau, prix) {
    if (pieces < prix) {
        alert('Tu as trop peu de ressources ! Continue à travailler encore un peu <3');
        return;
    }

    pieces = pieces - prix;
    document.getElementById('texte-pieces').textContent = pieces;
    const bonCadeau = document.createElement('li');
    bonCadeau.textContent = 'Récompense débloquée' + nomCadeau;
    document.getElementById('liste-achats').appendChild(bonCadeau);
    alert('Bravo ! Tu as débloqué une nouvelle récompense:' + nomCadeau);
    sauvegarderTout();
}

function ajouterTache() {
    const titre = document.getElementById('champ-titre').value;
    const categorie = document.getElementById('champ-categorie').value;
    const difficulte = document.getElementById('champ-difficulte').value;
    const date = document.getElementById('champ-date').value;
    const lieu = document.getElementById('champ-lieu').value;

    if (titre === '') {
        return;
    }

    let pointsXP = 5;
    let gainPieces = 2;
    let badge = 'Facile';

    if (difficulte === 'moyen') {
        pointsXP = 10;
        gainPieces = 5;
        badge = 'Moyen';
    
    } else if (difficulte === 'difficile') {
        pointsXP = 15;
        gainPieces = 10;
        badge = "Difficile";
    }

    const nouvelleLigne = document.createElement('li');
    nouvelleLigne.dataset.xp = pointsXP;
    nouvelleLigne.dataset.pieces = gainsPieces;
    nouvelleLigne.textContent = '[' + badge + ']' + categorie + ' : ' + titre + ' à ' + lieu + ' ( ' + date + ' ) ';

    nouvelleLigne.addEventListener('click', function(){
        if (nouvelleLigne.classList.contains('tache-faite')) {
            nouvelleLigne.classList.remove('tache-faite');
            gagnerXP(-pointsXP, -gainPieces);
        } else {
            nouvelleLigne.classList.add('tache-faite');
            gagnerXP (pointsXP, gainPieces);
        }
    });

    document.getElementById('liste-taches').appendChild(nouvelleLigne);
    document.getElementById('champ-titre').value = '';
    document.getElementById('champ-lieu').value = '';
    sauvegarderTout();
}

function dessinerCalendrier() {
    const grille = document.getElementById('grille-calendrier');
    const titreMois = document.getElementById('titre-mois');
    grille.innerHTML = '';
    const aujourdHui = new Date();
    const annee = dateAffichee.getFullYear();
    const mois = dateAffichee.getMonth();
    const jourActuel = aujourdHui.getDate();
    const totalJours = new Date(annee, mois + 1, 0).getDate();

    const nomsMois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    titreMois.textContent = nomsMois[mois] + ' ' + annee;

    let premierJour = new Date(annee, mois, 1).getDay();
    if (premierJour === 0) {
        premierJour = 7
    }

    for (let i = 1; i< premierJour; i++) {
        const caseVide = document.createElement('div');
        grille.appendChild(caseVide);
    }
    for (let jour = 1; jour <= totalJours; jour++) {
        const carre = document.createElement('div');
        carre.textContent = jour;
        carre.classList.add('case-jour');
        if (jour === aujourdHui.getDate() && mois === aujourdHui.getMonth() && annee === aujourdHui.getFullYear()) {
            carre.classList.add('aujourdhui')
        }
        const dateDeCetteCase = new Date(annee, mois, jour);
        const cleDate = obtenirCleDate(dateDeCetteCase);
        carre.addEventListener('click',function(){
            document.querySelectorAll('.case-jour').forEach(c => c.classList.remove('selectionne'));
            carre.classList.add('selectionne');
            dateCliquee = cleDate;
            document.getElementById('date-selectionnee').textContent = 'Planning du' + ' ' + jour + '/' + (mois + 1) + '/' + annee;
            afficherPlanningDuJour();

            jourAffiche = dateDeCetteCase;
            dessinerJour();
        });
        if (planningParDate[cleDate] && planningParDate[cleDate].length > 0) {
            carre.classList.add('a-des-evenements');
            const point = document.createElement('div');
            point.textContent = '°';
            point.style.fontSize = '18px';
            point.style.lineHeight = '10px';
            carre.appendChild(point);
        }
        grille.appendChild(carre);
    }
}

function changerMois(decalage) {
    dateAffichee.setMonth(dateAffichee.getMonth() + decalage);
    dessinerCalendrier();
}

function ajouterEvenementJour() {
    if (dateCliquee === '') {
        alert('Clique sur un jour dans calendrier');
        return;
    }
    const titre = document.getElementById('cours-titre').value;
    const heure = document.getElementById('cours-heure').value;
    const lieucal = document.getElementById('lieucalendrier').value;

    if (titre === '' || heure === '') {
        return;
    }

    if (!planningParDate[dateCliquee]) {
        planningParDate[dateCliquee] = [];
    }

    planningParDate[dateCliquee].push(heure + '-' + titre + '(' + lieucal + ')');
    planningParDate[dateCliquee].sort();
    document.getElementById('cours-titre').value = '';
    document.getElementById('lieucalendrier').value = '';
    afficherPlanningDuJour();
    sauvegarderTout();
}

dessinerCalendrier();

function afficherPlanningDuJour() {
    const liste = document.getElementById('liste-evenements-jour');
    liste.innerHTML = '';
    const evenements = planningParDate[dateCliquee] || [];
    evenements.forEach(item => {
        const ligne = document.createElement('li');
        ligne.textContent = item;
        liste.appendChild(ligne);
    });
}

function basculerTouteJournee() {
    const estTouteJournee = document.getElementById('evn-toute-journee').checked;
    const champDebut = document.getElementById('evn-heure');
    const champFin = document.getElementById('evn-heure-fin');

    if (estTouteJournee) {
        champDebut.style.display = 'none';
        champFin.style.display = 'none';
    } else {
        champDebut.style.display = 'inline-block';
        champFin.style.display = 'inline-block';
    }
}

function basculerHeures(idCase, idDebut, idFin) {
    const coche = document.getElementById(idCase).checked;
    document.getElementById(idDebut).style.display = coche ? 'none' : 'inline-block';
    document.getElementById(idFin).style.display = coche ? 'none' : 'inline-block';
}

function dessinerJour() {
    const cle= obtenirCleDate(jourAffiche);
    const evenementsDuJour = planningParDate[cle] || [];
    const nomsJours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    document.getElementById('titre-jour').textContent= nomsJours[jourAffiche.getDay()] + ' ' + jourAffiche.getDate() + '/' + (jourAffiche.getMonth() + 1) + '/' + jourAffiche.getFullYear();

    const zoneTouteJournee = document.getElementById('zone-toute-journee');
    if (zoneTouteJournee) {
        zoneTouteJournee.innerHTML = '';
        evenementsDuJour.forEach(item => {
            if (item.startsWith('JOURNEE')) {
                const banniere = document.createElement('div');
                banniere.classList.add('carte-cours');
                banniere.textContent = item.replace('JOURNEE -', 'Toute la journée : ');
                zoneTouteJournee.appendChild(banniere);
            }
        });
    }

    const grille = document.getElementById('grille-jour');
    grille.innerHTML = '';
    for (let h = 7; h <= 23; h++) {
        const heurePrefixe = h < 10 ? '0' + h : '' + h;
        const quarts = ['00', '15', '30', '45'];
        quarts.forEach(min => {
            const creneauExact = heurePrefixe + ':' + min;
            const ligneHeure = document.createElement('div');
            ligneHeure.classList.add('creneau-heure');
            ligneHeure.addEventListener('click', function(){
                document.getElementById('evn-heure').value = creneauExact;
                const heureSuivante = (h + 1) < 10 ? '0' + (h+1) : '' + (h + 1);
                document.getElementById('evn-heure-fin').value = heureSuivante + ':' + min;
                document.getElementById('heure-selectionnee').textContent = 'Créneau sélectionné : ' + creneauExact;
                document.getElementById('evn-titre').scrollIntoView({ behavior: 'smooth'});
                document.getElementById('evn-titre').focus();
            });

            const etiquette = document.createElement('div');
            etiquette.classList.add('colonne-heure');
            etiquette.textContent = creneauExact;
            ligneHeure.appendChild(etiquette);

            evenementsDuJour.forEach(item => {
                if (item.startsWith('JOURNEE')) {
                    return;
                }
                const debut = item.slice(0,5);
                let fin = debut
                if (item.slice(5,6) === 'à') {
                    fin = item.slice(6,11);
                }
                if (creneauExact === debut) {
                    const carte = document.createElement('div');
                    carte.classList.add('carte-cours');
                    carte.textContent = item;
                    ligneHeure.appendChild(carte);
                } else if (creneauExact > debut && creneauExact< fin) {
                    const suiteCarte = document.createElement('div');
                    suiteCarte.classList.add('carte-cours');
                    suiteCarte.textContent ='';
                    ligneHeure.appendChild(suiteCarte);
            
                }
            });
        
            grille.appendChild(ligneHeure);
        });
    }
}

function changerJour(decalage) {
    jourAffiche.setDate(jourAffiche.getDate() + decalage);
    dessinerJour();
}

function ajouterEvenementaujourdHui() {
    const cle = obtenirCleDate(jourAffiche);
    const titre = document.getElementById('evn-titre').value;
    const heure = document.getElementById('evn-heure').value;
    const heureFin = document.getElementById('evn-heure-fin').value;
    const estTouteJournee = document.getElementById('evn-toute-journee').checked;
    const lieu = document.getElementById('lieu').value;
    const notes = document.getElementById('notes').value;

    if (titre === '') {
        return;
    }

    if (!estTouteJournee && heure === '') {
        alert('Choisis une heure de début ou coche "Toute la journée" !');
        return
    }

    if (!planningParDate[cle]) {
        planningParDate[cle] =[];
    }

    const details = (lieu || notes) ? '(' + lieu + (notes ? '/' + notes : '') + ')': '';

    if (estTouteJournee) {
        planningParDate[cle].push('JOURNEE -' + titre + details);
    } else {
        const plageHoraire = heureFin ? heure + 'à' + heureFin : heure;
        planningParDate[cle].push(plageHoraire + '-' + titre + details);
    }

    planningParDate[cle].sort();
    document.getElementById('evn-titre').value = '';
    document.getElementById('lieu').value = '';
    document.getElementById('evn-heure').value = '';
    document.getElementById('evn-heure-fin').value = '';
    document.getElementById('evn-toute-journee').checked = false;
    basculerTouteJournee();
    document.getElementById('notes').value = '';
    dessinerJour();
    dessinerCalendrier();
    sauvegarderTout();
}

dessinerJour()

function ajouterRDV() {
    const rdvTitre = document.getElementById('rdv-titre').value;
    const rdvCategorie = document.getElementById('rdv-categorie').value;
    const rdvDate = document.getElementById('rdv-date').value;
    const rdvHeure = document.getElementById('rdv-heure').value;
    const rdvHeureFin = document.getElementById('rdv-heure-fin').value;
    const estTouteJournee = document.getElementById('rdv-toute-journee').checked;
    const rdvLieu = document.getElementById('rdv-lieu').value;
    const rdvNotes = document.getElementById('rdv-notes').value;

    if(rdvTitre === '' || rdvDate === '') {
        return;
    }

    if (!estTouteJournee && rdvHeure == '') {
        alert('Choisis une heure de début ou cohce "Toute la Journée" !');
        return
    }

    if (!rdvParDate[rdvDate]) {
        rdvParDate[rdvDate] =[];
    }

    if (!planningParDate[rdvDate]) {
        planningParDate[rdvDate] = [];
    }

    const details = (rdvLieu || rdvNotes) ? '(' + rdvLieu + (rdvNotes ? '-' + rdvNotes : '') + ')' : '';

    if (estTouteJournee) {
        rdvParDate[rdvDate].push('Toute la journée [' + rdvCategorie + '] -' + rdvTitre + details);
        planningParDate[rdvDate].push('JOURNEE - [' + rdvCategorie + ']' + rdvTitre + details);
    } else {
        const plageHoraire = rdvHeureFin ? rdvHeure + 'à' + rdvHeureFin : rdvHeure;
        rdvParDate[rdvDate].push(plageHoraire + '[' + rdvCategorie + '] -' + rdvTitre + details);
        planningParDate[rdvDate].push(plageHoraire + '- [' + rdvCategorie + ']' + rdvTitre + details);
    }


rdvParDate[rdvDate].sort();
planningParDate[rdvDate].sort();

document.getElementById('rdv-titre').value= '';
document.getElementById('rdv-date').value= '';
document.getElementById('rdv-heure').value= '';
document.getElementById('rdv-heure-fin').value= '';
document.getElementById('rdv-toute-journee').checked = false;
document.getElementById('rdv-lieu').value= '';
document.getElementById('rdv-notes').value= '';
basculerHeures('rdv-toute-journee', 'rdv-heure', 'rdv-heure-fin')

const partiesDate = rdvDate.split('-');
jourAffiche = new Date(partiesDate[0], partiesDate[1] - 1, partiesDate[2]);
dateCliquee = rdvDate;
document.getElementById('date-selectionnee').textContent = 'Planning du' + partiesDate[2] + '/' + partiesDate[1] + '/' + partiesDate[0];

afficherTousLesRdv();
dessinerCalendrier();
dessinerJour();
afficherPlanningDuJour();
sauvegarderTout();
}

function afficherTousLesRdv() {
    
    const listeRdv = document.getElementById('liste-rdv-chronologique');
    listeRdv.innerHTML = '';
    const nomsJours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const datesTriees = Object.keys(rdvParDate).sort();
    datesTriees.forEach(date => {
        const dateObj = new Date(date);
        const titreDate = document.createElement('h4');
        titreDate.classList.add('titre-date-rdv');
        titreDate.textContent = nomsJours[dateObj.getDay()] + ' ' + dateObj.toLocaleDateString('fr-FR');
        listeRdv.appendChild(titreDate);

        rdvParDate[date].forEach(item => {
            const carte = document.createElement('div');
            carte.classList.add('carte-rdv');
            carte.textContent = item;
            carte.addEventListener('click', function(){
                if (carte.classList.contains('rdv-fini')) {
                    return;
            }
        carte.classList.add('rdv-fini');
        gagnerXP (20);
    });
        listeRdv.appendChild(carte);
        });
    });
}

function obtenirCleDate(dateObj){
    const musiqueLancee = true;
    const annee = dateObj.getFullYear();
    const moisBrut = dateObj.getMonth() + 1;
    const jourBrut = dateObj.getDate();

    const mois = moisBrut < 10 ? '0' + moisBrut : moisBrut;
    const jour = jourBrut < 10 ? '0' + jourBrut : jourBrut;
    
    return annee + '-' + mois + '-' + jour;
}

function basculerSon() {
    const audio = document.getElementById('lecteur-son');
    const bouton = document.getElementById('btn-son');
    audio.volume = 0.15;
    if (audio.paused) {
        audio.play();
        bouton.textContent = 'Ambiance';
    } else {
        audio.pause();
        bouton.textContent = 'Ambiance: Off';
    }
}

document.addEventListener('click', function() {
    if (musiqueLancee === false) {
        musiqueLancee = true;

        const audio = document.getElementById('lecteur-son');
        audio.volume = 0.15;
        audio.play();

        document.getElementById('btn-son').textContent = 'Ambiance';
    }
});



function commencer() {
    if (chronoInterval !== null) {
        return;
    
    }
    const minutesChoisies = Number(document.getElementById('pomodoro-minutes').value);
    if (minutesChoisies <= 0) {
        return;
    }
    if (secondesRestantes <= 0){
        secondesRestantes = minutesChoisies * 60;
    }

    const minInitial = Math.floor(secondesRestantes/60);
    const secInitial = secondesRestantes % 60;
    const texteDepart = (minInitial < 10 ? '0' + minInitial : minInitial) + ':' + (secInitial < 10 ? '0' + secInitial : secInitial);
    document.getElementById('affichage-chrono').textContent = texteDepart;
    document.getElementById('mini-pomodoro').textContent = texteDepart;
    document.getElementById('mini-pomodoro').style.display = 'block';

    document.getElementById('lecteur-son').pause();
    document.getElementById('btn-son').textContent ='Ambiance: Off';
    const musiqueChoisie =document.getElementById('choix-musique').value;
    const lofi = document.getElementById('lecteur-lofi');
    if (musiqueChoisie !== 'aucune' && lofi){
        lofi.src = musiqueChoisie;
        lofi.volume = 0.3;
        lofi.play();
    }

    chronoInterval =  setInterval(function(){
        secondesRestantes = secondesRestantes - 1;
        const min = Math.floor(secondesRestantes / 60);
        const sec = secondesRestantes % 60;
        const texteTemps =(min < 10 ? '0' + min : min) + ':' + (sec < 10 ? '0' + sec : sec);
        document.getElementById('affichage-chrono').textContent = texteTemps;
        document.getElementById('mini-pomodoro').textContent = texteTemps + ' ' + 'min';
        if (secondesRestantes <= 0) {
            arrêter();
            gagnerXP(30);
            alert('Bravo pour ta session de révision petit renard ! <3')
        }

    }, 1000);
}

function arrêter() {
    clearInterval(chronoInterval);
    chronoInterval = null;
    secondesRestantes = 0;
    document.getElementById('mini-pomodoro').style.display = 'none';
    const lofi = document.getElementById('lecteur-lofi');
    lofi.pause();
    lofi.currentTime = 0;
    const minutesChoisies = Number(document.getElementById('pomodoro-minutes').value) || 25;
    const texteInitial =(minutesChoisies < 10 ? '0' + minutesChoisies : minutesChoisies) + ':00';
    document.getElementById('affichage-chrono').textContent = texteInitial;
}

function mettreEnPause() {
    clearInterval(chronoInterval);
    chronoInterval = null;
    document.getElementById('lecteur-lofi').pause();
}

async function sauvegarderTout() {
    const paquet = {
        xp: xp,
        niveau: niveau,
        pieces: pieces,
        planningParDate: planningParDate,
        rdvParDate: rdvParDate,
        tachesHTML: document.getElementById('liste-taches').innerHTML,
        achatsHTML: document.getElementById('liste-achats').innerHTML
    };

    const { error } = await db.from('sauvegarde').upsert({ id: 1, donnees: paquet });
    if (error) {
        console.error('Erreur sauvegarde Supabase :', error.message);
    } else {
        console.log('Sauvegarde réussie sur Supabase !');
    }
}

async function chargerTout() {
    const { data } = await db.from('sauvegarde').select('donnees').eq('id', 1).maybeSingle();

    if (data && data.donnees && data.donnees.niveau) {
        const d = data.donnees;
        xp = d.xp || 0;
        niveau = d.niveau || 1;
        pieces = d.pieces || 0;
        planningParDate = d.planningParDate || {};
        rdvParDate = d.rdvParDate || {};

        document.getElementById('texte-niveau').textContent = niveau;
        document.getElementById('texte-xp').textContent = xp;
        document.getElementById('barre-remplissage').style.width = xp + '%';
        document.getElementById('texte-pieces').textContent = pieces;
        document.getElementById('liste-taches').innerHTML = d.tachesHTML || '';
        document.getElementById('liste-achats').innerHTML = d.achatsHTML || '';

        document.querySelectorAll('#liste-taches li').forEach(ligne => {
            const pts = Number(ligne.dataset.xp) || 20;
            const pcs = Number(ligne.dataset.pieces) || 10;

            ligne.addEventListener('click', function() {
                if (ligne.classList.contains('tache-faite')) {
                    ligne.classList.remove('tache-faite');
                } else {
                    ligne.classList.add('tache-faite');
                    gagnerXP(pts, pcs);
                }
            })
        })

        dessinerCalendrier();
        dessinerJour();
        afficherTousLesRdv();
    }
}

chargerTout();