let revealedCards = localStorage.getItem("revealedCards") ?? ""

const expansions = [
  "Dominion",
  "Intrigue",
  "Seaside",
  "Alchemy",
  "Prosperity",
  "Cornucopia & Guilds",
  "Hinterlands",
  "Dark Ages",
  "Adventures",
  "Empires",
  "Nocturne",
  "Renaissance",
  "Menagerie",
  "Allies",
  "Plunder",
  "Rising Sun",
  "Promo",
]

const purposes = [ "Basic", "Kingdom Pile", "Mixed Pile Card", "Landscape", "Non-Supply", "Status" ]

for(let card of all_cards) {
    card.Name = card.Name.replace(/&#0?39;/g, "'")
    card.Expansion = card.Expansion.replace(/&amp;/g, "&")
}

function groupby(columns, values){
    let res = {}
    for (let value of values){
        let g = res;
        for (let column of columns){
            if (g[value[column]] === undefined)
                g[value[column]] = column == columns[columns.length - 1] ? []: {};
            g = g[value[column]]
        }
        g.push(value)
    }
    return res;
}

function shortName(name){
    return name
        .replace(/&#0?39;/g, "'")
        .toLowerCase()
        .replaceAll(/\W/g, "")
}

function cmp(a, b, f){
    const fa = f(a);
    const fb = f(b)
    return fa == fb ? 0 : fa < fb ? -1: 1;
}

function cardCmp(a, b){
    let res;
    for (let cost of ["Cost Debt", "Cost Potion", "Cost Coin"])
        if (res = cmp(a, b, c => c[cost] ?? -1)) return res;
    return cmp(a, b, c => c["Name"])
}

function h(tag, attrs, children){
    let elem = document.createElement(tag);
    for (let [attr, value] of Object.entries(attrs ?? {})){
        if (attr == 'innerText') {
            elem.innerText = attrs.innerText;
        } else if (attr == 'classList') {
            for (let c of attrs.classList)
                elem.classList.add(c)
        } else {
            elem.setAttribute(attr, value)
        }
    }
    for(let ch of children ?? [])
        elem.appendChild(ch)
    return elem;
}

function makeCounter(name, qty){
    return h('span', {
        'classList': ['counter'],
        'data-revealed': 0,
        'data-total': qty,
        'data-purpose': name,
        'innerText': ` (0/${qty})`, 
    })
}

let gb = groupby(["Expansion", "Purpose"], all_cards);

const card_board = document.getElementById('content');

const expansion_sections = expansions.map(exp => {
    const total_cards = Object.values(gb[exp]).reduce((ac, it) => ac + it.length, 0)
    const exp_title = h( "h2", {innerText: exp}, [makeCounter('title', total_cards)])
    const purposes_exp = purposes.flatMap(
        purpose => {
            const cards = gb[exp][purpose]
            if (cards === undefined) return []
            cards.sort(cardCmp)
            return [
                h("h3", {innerText: purpose}, [makeCounter(`${exp}:${purpose}`, cards.length)]),
                h("div", {classList: ["cards"]}, cards.map(card => 
                    h("div", {
                        'classList': ['card'], 
                        'data-name': card.Name, 
                        'data-key': shortName(card.Name)} 
                    )
                ))
            ]
        }
    )
    return h( "section", {id: exp}, [exp_title, ...purposes_exp])
})

expansion_sections.forEach(s => card_board.appendChild(s))

function updateCounter(counter){
    let revealed = Number.parseInt(counter.getAttribute('data-revealed')) + 1
    counter.setAttribute('data-revealed', revealed)
    let total = Number.parseInt(counter.getAttribute('data-total'))
    counter.innerText = ` (${revealed}/${total})`
}

document.getElementById("counter").replaceWith(makeCounter('input', all_cards.length))

function revealCard(key){
    let card_div = document.querySelector(`.card[data-key="${key}"]`)
    if (!card_div || card_div.classList.contains('revealed')) 
        return null;
    card_div.classList.add('revealed');
    let card = all_cards.find(it => shortName(it.Name) === key)
    for (let p of [`${card.Expansion}:${card.Purpose}`, 'title', 'input']){
        let counter = document.querySelector(`[data-purpose="${p}"]`);
        updateCounter(counter)
    }
    revealedCards += "|" + key
    localStorage.setItem("revealedCards", revealedCards)
    return card_div
}

revealedCards.split("|").filter(x => x != "").forEach(revealCard)

document.getElementById("guessInput").addEventListener("keydown", ev => {
    if (ev.key != 'Enter') return;
    let key = shortName(ev.target.value)
    card_div = revealCard(key)
    if (card_div === null)
        return;
    card_div.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    })
    ev.target.select()
})

document.getElementById("resetBtn").addEventListener("click", () => {
    for(let card of document.getElementsByClassName("card"))
        card.classList.remove("revealed")
    for(let counter of document.querySelectorAll("[data-purpose]")){
        counter.setAttribute('data-revealed', 0)
        const total = counter.getAttribute("data-total")
        counter.innerText = ` (0/${total})`
    }
    revealedCards = ""
    localStorage.setItem("revealedCards", "")
})
