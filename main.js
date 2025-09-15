      const medicines = [
        { id: 1, name: "药品1" },
        { id: 2, name: "药品2" },
        { id: 3, name: "药品3" },
        { id: 4, name: "药品4" },
        { id: 5, name: "药品5" },
        { id: 6, name: "药品6" },
        { id: 7, name: "药品7" },
      ];

      /* ========== BCM 引脚映射 ========== */
      const PIN_MAP = { 1: 17, 2: 18, 3: 27, 4: 22, 5: 23, 6: 24, 7: 25 };

      /* ========== 动态渲染药筒列表 ========== */
      const listEl = document.getElementById("medicineList");
      medicines.forEach((m) => {
        const label = document.createElement("label");
        label.className = "flex items-center gap-2 cursor-pointer select-none";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.id = `tube${m.id}`;
        cb.className = "h-4 w-4 accent-blue-600";
        const span = document.createElement("span");
        span.textContent = `${m.id}号 - ${m.name}`;
        label.append(cb, span);
        listEl.appendChild(label);
      });

      /* ========== 确认按钮（控制 GPIO） ========== */
      document.getElementById("confirmBtn").addEventListener("click", () => {
        // 针对所有药筒，收集 pin 和 状态
        const tasks = medicines.map((m) => {
          const cb = document.getElementById(`tube${m.id}`);
          return {
            pin: PIN_MAP[m.id],
            state: cb.checked ? 1 : 0,
          };
        });
        // 并行发送每个引脚的状态
        Promise.all(
          tasks.map(({ pin, state }) =>
            fetch("/api/gpio", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pin, state }),
            }).then((res) => {
              if (!res.ok) throw new Error(`GPIO${pin} → ${res.statusText}`);
            })
          )
        )
          .then(() => alert("GPIO 状态已更新"))
          .catch((err) => alert("控制失败：" + err.message));
      });

      /* ========== 打印按钮 ========== */
      const printBtn = document.getElementById("printBtn");
      printBtn.addEventListener("click", () => {
        const selectedIds = [
          ...document.querySelectorAll("#medicineList input:checked"),
        ].map((cb) => +cb.id.replace("tube", ""));
        if (!selectedIds.length) return alert("请至少选择一个药！");

        const chosen = medicines.filter((m) => selectedIds.includes(m.id));
        const tbl = document.getElementById("labelTable");
        tbl.innerHTML = "";

        let col = 0,
          tr;
        chosen.forEach((m) => {
          if (col === 0) {
            tr = document.createElement("tr");
            tbl.appendChild(tr);
          }
          const td = document.createElement("td");
          td.innerHTML = `<div style="font-size:18pt;line-height:1;">${m.id}</div><div style="font-size:12pt;line-height:1.1;">${m.name}</div>`;
          tr.appendChild(td);
          col = (col + 1) % 2;
        });
        if (col === 1) {
          tr.firstElementChild.setAttribute("colspan", "2");
        }

        const area = document.getElementById("printArea");
        area.classList.remove("hidden");
        window.print();
        area.classList.add("hidden");
      });