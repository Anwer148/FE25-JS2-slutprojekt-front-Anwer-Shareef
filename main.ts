import { addTask, addMember, getMembers } from "./src/modules/api.ts";
import { loadTasks } from "./src/modules/ui.ts";
import { Member } from "./src/modules/Members.ts";

const addTaskForm = document.querySelector('#addTaskForm') as HTMLFormElement;
const addMemberForm = document.querySelector('#addMemberForm') as HTMLFormElement;
const memberList = document.querySelector('#memberList') as HTMLUListElement;


async function renderMemberList() {
    memberList.innerHTML = '';
    try {
        const members = await getMembers();
        members.forEach(memberData => {
            const member = new Member(memberData);
            const listItem = document.createElement('li');
            listItem.textContent = `${member.name} (${member.roles.join(', ')})`;
            memberList.appendChild(listItem);
        });
    } catch (error) {
        console.error("Fel vid hämtning av medlemmar:", error);
    }
}


function showError(message: string) {
    const errorDiv = document.getElementById("errorMessage") as HTMLDivElement;
    errorDiv.textContent = message;
    errorDiv.style.display = "block";

    setTimeout(() => {
        errorDiv.style.display = "none";
    }, 10000);
}


addTaskForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(addTaskForm);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as "UX" | "Frontend" | "Backend";

    if (!title || !title.trim()) {
        showError("Titel måste anges.");
        return;
    }

    if (!description || !description.trim()) {
        showError("Beskrivning måste anges.");
        return;
    }

    if (!category) {
        showError("Kategori måste väljas.");
        return;
    }

    try {
        await addTask({
            timestamp: new Date(),
            title: title,
            description: description,
            category: category,
            status: "new",
            assigned: undefined
        });
        addTaskForm.reset();
        loadTasks();
    } catch (error) {
        showError("Ett fel uppstod vid skapandet av uppgiften. Försök igen.");
        console.error("Fel vid skapande av uppgift:", error);
    }
});


addMemberForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(addMemberForm);
    const name = formData.get("name") as string;
    const roles = formData.getAll("roles") as ("UX" | "Frontend" | "Backend")[];

    if (!name.trim()) {
        showError("Namnet får inte vara tomt.");
        return;
    }

    if (roles.length === 0) {
        showError("Minst en roll måste väljas.");
        return;
    }

    try {
        await addMember({ name, roles });
        addMemberForm.reset();
        renderMemberList();
    } catch (error) {
        showError("Ett fel uppstod vid skapandet av medlemmen. Försök igen.");
        console.error("Fel vid skapande av medlem:", error);
    }
});

loadTasks();
renderMemberList();