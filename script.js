let taskdata = {};
const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");

let columns = [todo, progress, done];

let dragElement = null;

function addTask(title, desc, column){
    const div = document.createElement("div");

            div.classList.add("task");
            div.setAttribute("draggable", "true");

            div.innerHTML = `<h2>${title}</h2>
                    <p>${desc}</p>
                    <button>Delete</button>`

            column.appendChild(div);

            div.addEventListener("drag", (e) => {
                dragElement = div;
            })

            const deletebtn = div.querySelector("button");
            deletebtn.addEventListener("click", (e)=>{
                div.remove();
                updateTaskCount()
            })

            return div;
}

function updateTaskCount(){
    columns.forEach(col => {
        const tasks = col.querySelectorAll(".task");
        const count = col.querySelector(".right");

        taskdata[col.id] = Array.from(tasks).map(t => {
            return {
                title: t.querySelector("h2").textContent,
                desc: t.querySelector("p").textContent
            }
        })

        localStorage.setItem("tasks", JSON.stringify(taskdata));
        count.textContent = tasks.length;
    })
}

if (localStorage.getItem("tasks")) {
    const data = JSON.parse(localStorage.getItem("tasks"));

    for (const col in data) {
        const column = document.querySelector(`#${col}`);
        data[col].forEach(task => {
            
            addTask(task.title, task.desc, column)

        })

        updateTaskCount();

    }
}

const tasks = document.querySelectorAll(".task");

tasks.forEach(task => {
    task.addEventListener("drag", (e) => {
        dragElement = task;
    })
})

function addDragEventsOnColumn(column) {
    column.addEventListener("dragenter", (e) => {
        e.preventDefault();
        column.classList.add("hover-over");
    })
    column.addEventListener("dragleave", (e) => {
        e.preventDefault();
        column.classList.remove("hover-over");
    })
    column.addEventListener("dragover", (e) => {
        e.preventDefault();
    })
    column.addEventListener("drop", (e) => {
        e.preventDefault();
        column.appendChild(dragElement);
        column.classList.remove("hover-over");

        updateTaskCount();

    })

}

addDragEventsOnColumn(todo);
addDragEventsOnColumn(progress);
addDragEventsOnColumn(done);


const togglemodalbutton = document.querySelector("#togglemodal");
const modalbg = document.querySelector(".modal .bg");
const modal = document.querySelector(".modal");
const addtaskbtn = document.querySelector("#add-new-task")



togglemodalbutton.addEventListener("click", () => {
    modal.classList.toggle("active");
})

modalbg.addEventListener("click", () => {
    modal.classList.remove("active");
})

addtaskbtn.addEventListener("click", (e) => {
    const tasktitle = document.querySelector("#tasktitle").value;
    const textdesc = document.querySelector("#textdesc").value;

    addTask(tasktitle,  textdesc, todo);

    updateTaskCount();

    modal.classList.remove("active");

   document.querySelector("#tasktitle").value ="";
   document.querySelector("#textdesc").value ="";

})
