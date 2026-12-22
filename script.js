const db = supabase.createClient(
    "https://yxmdttigbeghcwxppjvk.supabase.co",
    "sb_publishable_-PpIKjXeOYQXmHfjqt3TJA_VJyITY9Z"
);

const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;

const shown = new Set();

function showGift(gift) {
    if (shown.has(gift.id)) return;
    shown.add(gift.id);

    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";

    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });

    tree.appendChild(image);

    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}

async function loadGifts() {
    const { data, error } = await db.from("gifts").select("*").order("created_at");
    if (error) { console.error(error); return; }
    data.forEach(showGift);
}

db.channel("gifts")
  .on("postgres_changes", { event: "INSERT", schema: "public", table: "gifts" },
      payload => showGift(payload.new))
  .subscribe();

loadGifts();

hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});

function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("click", function (event) {
    if (!placing) return;

    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);

    stopPlacing();
    writeBox.showModal();
});

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;
    const submitButton = form.querySelector("button[type='submit']");
    if (submitButton.disabled) return;
    submitButton.disabled = true;

    const { error } = await db.from("gifts").insert({
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: picture,
        x: tapX,
        y: tapY
    });
    submitButton.disabled = false;
    if (error) { alert("couldn't hang your gift :["); console.error(error); return; }

    messageInput.value = "";
    writeBox.close();
});

formCancel.addEventListener("click", function () {
    writeBox.close();
});

closeButton.addEventListener("click", function () {
    readBox.close();
});