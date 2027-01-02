const { to, byHash } = document.currentScript.dataset
const target = JSON.parse(byHash)[location.hash] || to
location.replace(target + location.search + location.hash)
