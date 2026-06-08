class App {
    constructor() {
        this.MOCK_API_URL = "https://6a2321805c610353286abd6a.mockapi.io/test/users"
        this.users = [];


        this.createUserForm = document.querySelector("#createUserForm")
        this.userName = document.querySelector("#userName")
        this.userCity = document.querySelector("#userCity")
        this.userImage = document.querySelector("#userImage")
        this.createUserBtn = document.querySelector("#createUserBtn")
        this.usersGrid = document.querySelector("#usersGrid")
        this.userCardTemplate = document.querySelector("#userCardTemplate")

        this.modalOverlay = document.querySelector("#modalOverlay")
        this.modalClose = document.querySelector("#modalClose")
        this.cancelEditBtn = document.querySelector("#cancelEditBtn")
        this.editForm = document.querySelector("#editForm")
        this.editUserId = document.querySelector("#editUserId")
        this.editName = document.querySelector("#editName")
        this.editCity = document.querySelector("#editCity")
        this.editImage = document.querySelector("#editImage")

        this.bindEvents()
        this.getUsersAsync()
    }
    bindEvents() {
        this.createUserForm.addEventListener("submit", (e) => {
            e.preventDefault()
            this.createUserAsync()
            this.createUserForm.reset()
            this.getUsersAsync()
        })

        this.usersGrid.addEventListener("click", (e) => {
            const deleteBtn = e.target.closest("[data-action=delete]")
            const editBtn = e.target.closest("[data-action=edit]")
            const card = e.target.closest(".user-card")

            if (deleteBtn && card) {
                const id = card.dataset.userId
                this.deleteUserAsync(id)
            }
            if (editBtn && card) {
                const id = card.dataset.userId
                this.openEditModal(id)
            }
        })

        this.modalClose.addEventListener("click", () => {
            this.modalOverlay.style.display = 'none'
        })

        this.editForm.addEventListener("submit", (e) => {
            e.preventDefault()
            this.editUserAsync(this.editUserId.value)
        })
        this.cancelEditBtn.addEventListener("click", (e) => {
            e.preventDefault()
            this.modalOverlay.style.display = 'none'
        })

    }
    async getUsersAsync() {
        try {
            const response = await fetch(this.MOCK_API_URL)
            this.users = await response.json()
            this.showUsers()
        } catch (error) {
            console.log('ошибка')
        }
    }
    async showUsers() {
        this.usersGrid.innerHTML = '';
        this.users.forEach(user => {
            const template = this.userCardTemplate.content.cloneNode(true)
            const card = template.querySelector(".user-card")
            card.dataset.userId = user.id

            template.querySelector("[data-field=city]").textContent = user.city
            template.querySelector("[data-field=image]").src = user.avatar
            template.querySelector("[data-field=name]").textContent = user.name

            this.usersGrid.append(template)
        });
    }
    async createUserAsync() {
        try {
            const data = {
                name: this.userName.value.trim(),
                avatar: this.userImage.value,
                city: this.userCity.value.trim()
            }
            const response = await fetch(this.MOCK_API_URL, {
                method: "POST",
                body: JSON.stringify(data),
                headers: {
                    'Content-type': 'application/json'
                }
            })
            const newUser = await response.json()
            this.users.push(newUser)
            this.showUsers()
        } catch (error) {
            console.log('ошибка:', error)
        }
    }
    async deleteUserAsync(id) {
        try {
            const response = await fetch(`${this.MOCK_API_URL}/${id}`, {
                method: 'DELETE'
            })
            if (!response.ok) {
                throw new Error("Ошибка при удалении пользователя")
            }
            this.users = this.users.filter(user => user.id !== id)
            this.showUsers()
        } catch (error) {
            console.log('ошибка:', error)
        }
    }
    openEditModal(id) {
        const user = this.users.find(user => user.id === id);
        this.editUserId.value = user.id;
        this.editName.value = user.name;
        this.editCity.value = user.city;

        // Пытаемся найти опцию в select, если нет - устанавливаем как есть
        const imageOption = Array.from(this.editImage.options).find(opt => opt.value === user.avatar);
        if (imageOption) {
            this.editImage.value = user.avatar;
        } else {
            // Если изображение не из списка, добавляем его как новую опцию
            const newOption = document.createElement('option');
            newOption.value = user.avatar;
            newOption.textContent = 'Custom image';
            this.editImage.add(newOption);
            this.editImage.value = user.avatar;
        }

        this.modalOverlay.style.display = 'block';
    }
    async editUserAsync(id) {
        try {
            const response = await fetch(`${this.MOCK_API_URL}/${id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    name: this.editName.value,
                    city: this.editCity.value,
                    avatar: this.editImage.value,
                }),
                headers: {
                    'Content-Type': 'application/json'
                }
            })
            if (!response.ok) {
                throw new Error("Ошибка при обновлении пользователя")
            }
            this.modalOverlay.style.display = 'none'
            this.getUsersAsync()
        } catch (error) {
            console.error(error)
        }
    }
}

new App()