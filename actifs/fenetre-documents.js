/*
 * socle-php — fenêtre de documents (2.11) : un ou plusieurs PDF ou photos à l'écran, sans les télécharger, et de quoi décider en dessous.
 *
 *   <button type="button" data-fenetre-documents="piece-12">Voir</button>
 *   <dialog id="piece-12" class="fenetre-documents" aria-label="…">
 *     <div class="fenetre-documents-tete"><h2>…</h2><button type="button" data-fermer aria-label="Fermer">✕</button></div>
 *     <div class="fenetre-documents-pieces">
 *       <figure data-document="/piece?id=12&voir=1" data-format="pdf"><figcaption>Titre <a href="/piece?id=12">Télécharger</a></figcaption></figure>
 *     </div>
 *     <div class="fenetre-documents-pied">… formulaire, boutons …</div>   (facultatif)
 *   </dialog>
 *
 * Un document n'est demandé au serveur qu'à l'ouverture, et retiré de la page à la fermeture. data-format : « pdf », sinon une image
 * (un clic l'agrandit). Échap, « ✕ » ou un clic à côté ferment. Garder un lien de téléchargement : un téléphone peut n'afficher que la
 * première page d'un PDF. Côté serveur, l'adresse d'aperçu répond en « Content-Disposition: inline » et se laisse encadrer par le site
 * lui-même (X-Frame-Options: SAMEORIGIN) ; sans cela le cadre reste vide.
 */
(function () {
    'use strict';
    if (typeof HTMLDialogElement !== 'function') return;

    function vider(fenetre) {
        fenetre.querySelectorAll('.fenetre-documents-vue').forEach(function (v) { v.remove(); });
    }

    function charger(fenetre) {
        vider(fenetre);
        fenetre.querySelectorAll('figure[data-document]').forEach(function (figure) {
            var pdf = figure.getAttribute('data-format') === 'pdf';
            var titre = figure.getAttribute('data-titre') || 'Document';
            var vue = document.createElement('div');
            vue.className = 'fenetre-documents-vue';
            var contenu = document.createElement(pdf ? 'iframe' : 'img');
            if (pdf) {
                contenu.title = titre;
                contenu.src = figure.getAttribute('data-document') + '#navpanes=0&view=FitH';
            } else {
                contenu.alt = titre;
                contenu.src = figure.getAttribute('data-document');
                contenu.addEventListener('click', function () { vue.classList.toggle('agrandie'); });
                contenu.addEventListener('error', function () { vue.textContent = 'Ce document ne s’affiche pas ici : téléchargez-le.'; });
            }
            vue.appendChild(contenu);
            figure.appendChild(vue);
        });
    }

    document.addEventListener('click', function (e) {
        if (!e.target.closest) return;
        var bouton = e.target.closest('[data-fenetre-documents]');
        if (bouton) {
            var fenetre = document.getElementById(bouton.getAttribute('data-fenetre-documents'));
            if (!fenetre || fenetre.open) return;
            e.preventDefault();
            charger(fenetre);
            fenetre.addEventListener('close', function () { vider(fenetre); }, { once: true });
            fenetre.showModal();
            return;
        }
        var ouverte = e.target.closest('dialog.fenetre-documents');
        if (ouverte && (e.target === ouverte || e.target.closest('[data-fermer]'))) ouverte.close();
    });
})();
