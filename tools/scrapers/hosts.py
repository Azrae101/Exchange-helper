"""
Matches a host-university name from an external source to a university page
on the site (the names in data/reports.js).

Matching is deliberately strict: an exact normalised name, or an alias listed
below. Anything else counts as "no match", so a report is never attached to
the wrong university. Add aliases here when a source spells a name differently.
"""

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent

# site name -> other spellings (Otago partner list, SFU report list, Erasmus+ legal names)
ALIASES = {
    "Fachhochschule Oberösterreich": ["FH OO STUDIENBETRIEBS GMBH", "University of Applied Sciences Upper Austria"],
    "KU Leuven": ["KATHOLIEKE UNIVERSITEIT LEUVEN", "Katholieke Universiteit Leuven"],
    "Czech Technical University (CTU) in Prague": ["CESKE VYSOKE UCENI TECHNICKE V PRAZE", "Czech Technical University in Prague"],
    "University of Economics, Prague": ["VYSOKA SKOLA EKONOMICKA V PRAZE", "Prague University of Economics and Business",
                                        "University of Economics Prague"],
    "Aalto University": ["AALTO-KORKEAKOULUSAATIO", "AALTO-KORKEAKOULUSAATIO SR", "Aalto University – School of Business",
                         "Aalto University School of Business"],
    "Åbo Akademi University": ["ABO AKADEMI"],
    "Albert-Ludwigs-Universität Freiburg": ["ALBERT-LUDWIGS-UNIVERSITAET FREIBURG", "University of Freiburg"],
    "Goethe-Universität Frankfurt am Main": ["JOHANN WOLFGANG GOETHE UNIVERSITAET FRANKFURT AM MAIN",
                                             "JOHANN WOLFGANG GOETHE-UNIVERSITATFRANKFURT AM MAIN", "Goethe University Frankfurt"],
    "Aristoteleio Panepistimio Thessalonikis": ["ARISTOTELIO PANEPISTIMIO THESSALONIKIS", "Aristotle University of Thessaloniki"],
    "Oikonomiko Panepistimio Athinon (OPA)": ["ATHENS UNIVERSITY OF ECONOMICS AND BUSINESS - RESEARCH CENTER",
                                              "Athens University of Economics and Business"],
    "Budapesti Corvinus Egyetem": ["BUDAPESTI CORVINUS EGYETEM", "Corvinus University", "Corvinus University of Budapest"],
    "Pázmány Péter Katolikus Egyetem": ["PAZMANY PETER KATOLIKUS EGYETEM"],
    "University of Iceland": ["HASKOLI ISLANDS"],
    "Ollscoil na Gaillimhe - University of Galway": ["NATIONAL UNIVERSITY OF IRELAND, GALWAY", "University of Galway",
                                                     "National University of Ireland Galway", "NUI Galway"],
    "University College Cork": ["UCC"],
    "Politecnico di Milano": ["POLITECNICO DI MILANO"],
    "University Luiss Guido Carli": ["LUISS LIBERA UNIVERSITA INTERNAZIONALE DEGLI STUDI SOCIALI GUIDO CARLI", "LUISS Guido Carli",
                                     "LUISS University"],
    "Vilniaus Universitetas": ["VILNIAUS UNIVERSITETAS", "Vilnius University"],
    "Erasmus Universiteit Rotterdam": ["ERASMUS UNIVERSITEIT ROTTERDAM", "Rotterdam School of Management - Erasmus",
                                       "Erasmus University Rotterdam", "Rotterdam School of Management"],
    "BI Handelshøyskolen": ["STIFTELSEN HANDELSHOYSKOLEN BI", "BI Norwegian Business School"],
    "Universidade Católica Portuguesa": ["UNIVERSIDADE CATOLICA PORTUGUESA", "Catolica Lisbon School of Business and Economics"],
    "Universidade de Lisboa": ["UNIVERSIDADE DE LISBOA", "University of Lisbon"],
    "Universidade do Porto": ["UNIVERSIDADE DO PORTO", "University of Porto"],
    "University of Ljubljana": ["UNIVERZA V LJUBLJANI"],
    "Autonomous University of Madrid": ["UNIVERSIDAD AUTONOMA DE MADRID", "Universidad Autonoma de Madrid"],
    "Charles III University of Madrid": ["UNIVERSIDAD CARLOS III DE MADRID", "Universidad Carlos III de Madrid"],
    "Karlstad University": ["KARLSTADS UNIVERSITET"],
    "Karolinska Institute": ["KAROLINSKA INSTITUTET"],
    "Eidgenössische Technische Hochschule (ETH) Zürich": ["ETH Zurich", "ETH Zürich", "Swiss Federal Institute of Technology Zurich"],
    "Universität Basel": ["University of Basel"],
    "Universität Bern": ["University of Bern"],
    "Bogaziçi Üniversitesi": ["BOGAZICI UNIVERSITESI", "Bogazici University"],
    "Koc University": ["KOC UNIVERSITY", "Koç University"],
    "Sabanci Üniversitesi": ["SABANCI UNIVERSITESI", "Sabanci University"],
    "Aberystwyth University": ["ABERYSTWYTH UNIVERSITY"],
    "Bath Spa University": ["BATH SPA UNIVERSITY"],
    "Pontificia Universidad Católica de Chile": ["Pontificia Universidad Catolica de Chile", "PUC Chile"],
    "Instituto Tecnológico y de Estudios Superiores de Monterrey (ITESM)": ["Tecnológico de Monterrey", "Tecnologico de Monterrey",
                                                                           "Monterrey Institute of Technology"],
    "National Taiwan University": [],
    "National University of Singapore": ["NUS"],
    "Nanyang Technological University": ["NTU Singapore"],
    "Singapore Management University": ["SMU"],
    "Hokkaido University": [],
    "Keio University": [],
    "Kobe University": [],
    "Nagoya University": [],
    "Hitotsubashi University": [],
    "Korea University": [],
    "Seoul National University": [],
    "Chulalongkorn University": [],
    "Thammasat University": [],
    "Dalhousie University": [],
    "Brock University": [],
    "Concordia University": [],
    "McMaster University": [],
    "Australian National University": ["The Australian National University", "ANU"],
    "Adelaide University": ["University of Adelaide", "The University of Adelaide"],
    "Deakin University": [],
    "James Cook University": [],
    "Hebrew University of Jerusalem": ["The Hebrew University of Jerusalem"],
    "Tel Aviv University": [],
    "University of Otago": [],
    "Auckland University of Technology": ["AUT"],
    "Georgia State University": [],
    "Insper - Instituto de Ensino e Pesquisa": ["Insper"],
    "Ecole de Management de Lyon": ["EMLYON Business School", "emlyon business school", "EM Lyon"],
    "University of Greenland": ["Ilisimatusarfik"],
    "Mary Immaculate College": [],
}

_DROP = {"the", "of", "de", "di", "da", "do", "and", "in", "at", "la", "le"}


def norm(name):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return " ".join(w for w in s.split() if w not in _DROP)


def site_universities():
    raw = (ROOT / "data" / "reports.js").read_text(encoding="utf-8")
    data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
    return [(u["name"], u["country"]) for u in data["universities"]]


class Matcher:
    def __init__(self):
        self.unis = site_universities()
        self.country = dict(self.unis)
        self.index = {}
        for name, _ in self.unis:
            self.index[norm(name)] = name
            for a in ALIASES.get(name, []):
                self.index[norm(a)] = name

    def match(self, name):
        """Site university name, or None."""
        if not name:
            return None
        return self.index.get(norm(name))

    def match_trailing(self, name):
        """Like match(), but also tries dropping trailing words, for labels that
        append a city ("Korea University Seoul"). Still exact on what's left,
        and never shorter than two words."""
        hit = self.match(name)
        if hit:
            return hit
        raw = unicodedata.normalize("NFKD", re.sub(r"\(.*?\)", " ", name)).encode("ascii", "ignore").decode().lower()
        words = re.sub(r"[^a-z0-9 ]", " ", raw).split()
        # Drop at most two trailing words, and never one that follows a connector:
        # "Hokkaido University of Education" must not become "Hokkaido University".
        for _ in range(2):
            if len(words) < 3 or words[-2] in {"of", "for", "de", "di", "da", "do", "and", "in", "at", "la", "le", "der", "des"}:
                return None
            words = words[:-1]
            hit = self.index.get(norm(" ".join(words)))
            if hit:
                return hit
        return None
