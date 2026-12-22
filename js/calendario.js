// Calendario JS (Doble Panel)
let currentMonth = new Date();
let selectedDate = new Date();
let monthAppointments = [];

function formatearFecha(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

document.addEventListener('DOMContentLoaded', () => {

    // 1. PRIMERO DEFINIMOS LA FUNCIÓN (Para que no dé el error "is not defined")
    const addSafeEventListener = (id, event, callback) => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener(event, callback);
        } else {
            console.warn(`[AVISO] No se encontró el botón: "${id}"`);
        }
    };

    // 2. Modales
    const addSessionModal = document.getElementById('addSessionModal');
    const bookSessionModal = document.getElementById('bookSessionModal');

    // 3. Controles de mes (Protegidos)
    addSafeEventListener('prevMonthBtn', 'click', () => {
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        window.cargarCalendarioMes();
    });

    addSafeEventListener('addSessionBtn', 'click', () => {
        const addSessionModal = document.getElementById('addSessionModal');
        if (addSessionModal) {
            // Buscar el input de la fecha y autocompletarlo con el día marcado
            const diaInput = document.getElementById('sessionDate');
            if (diaInput && selectedDate) {
                diaInput.value = formatearFecha(selectedDate);
            }

            addSessionModal.classList.add('active');
        }
    });

    // -- LÓGICA CLONADA DE LA APP (GENERAR RUTINA MULTI-FRANJA)
    // ========================================================
    function agregarFranjaRutinaWeb(inicioPorDefecto, finPorDefecto, precioPorDefecto) {
        const container = document.getElementById('rutinaFranjasContainer');
        if (!container) return;
        let inicio = inicioPorDefecto;
        let fin = finPorDefecto;
        let precio = (precioPorDefecto !== undefined && precioPorDefecto !== null) ? precioPorDefecto : '';
        const filasExistentes = container.querySelectorAll('.rutina-franja-row');
        if (!inicio || !fin) {
            if (filasExistentes.length > 0) {
                const ultimaFila = filasExistentes[filasExistentes.length - 1];
                const ultimoFin = ultimaFila.querySelector('.rutina-fin').value || '10:00';
                const ultimoPrecio = ultimaFila.querySelector('.rutina-precio').value || '';
                inicio = ultimoFin;
                // Calculamos 1 hora después de la última
                const [hStr, mStr] = ultimoFin.split(':');
                const h = parseInt(hStr, 10);
                const nextH = (h + 1) % 24;
                fin = `${String(nextH).padStart(2, '0')}:${mStr || '00'}`;
                precio = ultimoPrecio; // Copia el precio anterior automáticamente
            } else {
                inicio = '09:00';
                fin = '10:00';
            }
        }
        const row = document.createElement('div');
        row.className = 'rutina-franja-row';
        row.style.cssText = 'display: flex; gap: 8px; align-items: center; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 6px 10px;';
        row.innerHTML = `
            <input type="time" class="form-control rutina-inicio" value="${inicio}" style="flex: 1; padding: 0.45rem 0.4rem; text-align: center; font-weight: 600; font-size: 0.95rem;">
            <span style="color: #94A3B8; font-weight: bold; font-size: 0.9rem;">→</span>
            <input type="time" class="form-control rutina-fin" value="${fin}" style="flex: 1; padding: 0.45rem 0.4rem; text-align: center; font-weight: 600; font-size: 0.95rem;">
            <input type="number" step="0.5" class="form-control rutina-precio" placeholder="00.00" value="${precio}" style="width: 95px; padding: 0.45rem 0.4rem; text-align: center; font-size: 0.95rem;">
            <button type="button" class="btn-delete-franja" title="Eliminar franja" style="width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; background: #FEE2E2; border: none; border-radius: 8px; color: #EF4444; cursor: pointer; transition: all 0.2s;">
                <i class="fa-solid fa-trash-can" style="font-size: 0.85rem;"></i>
            </button>
        `;
        // Al cambiar inicio, auto-ajustar fin a 1 hora después
        const inputInicio = row.querySelector('.rutina-inicio');
        const inputFin = row.querySelector('.rutina-fin');
        inputInicio.addEventListener('change', () => {
            if (inputInicio.value) {
                const [hStr, mStr] = inputInicio.value.split(':');
                const h = parseInt(hStr, 10);
                const nextH = (h + 1) % 24;
                inputFin.value = `${String(nextH).padStart(2, '0')}:${mStr || '00'}`;
            }
        });
        // Botón borrar fila
        const btnDel = row.querySelector('.btn-delete-franja');
        btnDel.addEventListener('click', () => {
            row.remove();
            actualizarBotonesEliminarFranja();
        });
        container.appendChild(row);
        actualizarBotonesEliminarFranja();
    }
    function actualizarBotonesEliminarFranja() {
        const container = document.getElementById('rutinaFranjasContainer');
        if (!container) return;
        const filas = container.querySelectorAll('.rutina-franja-row');
        filas.forEach(f => {
            const btn = f.querySelector('.btn-delete-franja');
            if (btn) {
                if (filas.length <= 1) {
                    btn.style.opacity = '0.3';
                    btn.style.pointerEvents = 'none';
                    btn.style.cursor = 'not-allowed';
                } else {
                    btn.style.opacity = '1';
                    btn.style.pointerEvents = 'auto';
                    btn.style.cursor = 'pointer';
                }
            }
        });
    }
    addSafeEventListener('rutinaAddFranjaBtn', 'click', () => {
        agregarFranjaRutinaWeb();
    });
    addSafeEventListener('generarRutinaBtn', 'click', () => {
        const modal = document.getElementById('generarRutinaModal');
        if (!modal) return;
        // Si es clínica/centro, mostrar selector de profesional y sincronizar lista
        if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
            const groupFisio = document.getElementById('rutinaGroupSelectFisio');
            const selectRutina = document.getElementById('rutinaFisioSelect');
            const selectSession = document.getElementById('sessionFisioSelect');
            if (groupFisio) groupFisio.style.display = 'block';
            if (selectRutina && selectSession && selectSession.innerHTML && !selectRutina.innerHTML) {
                selectRutina.innerHTML = selectSession.innerHTML;
            }
        }
        // Inicializar Desde Fecha y Hasta Fecha con el día de hoy
        const hoy = formatearFecha(new Date());
        const startInput = document.getElementById('rutinaStartDate');
        const endInput = document.getElementById('rutinaEndDate');
        if (startInput) {
            startInput.min = hoy;
            startInput.value = hoy;
        }
        if (endInput) {
            endInput.min = hoy;
            endInput.value = hoy;
        }
        // Si no hay filas, inicializar con la primera (09:00 a 10:00)
        const container = document.getElementById('rutinaFranjasContainer');
        if (container && container.children.length === 0) {
            agregarFranjaRutinaWeb('09:00', '10:00', '');
        }
        modal.classList.add('active');
    });

    // Sincronizar Hasta Fecha automáticamente al cambiar Desde Fecha
    addSafeEventListener('rutinaStartDate', 'change', (e) => {
        const nuevaInicio = e.target.value;
        const endInput = document.getElementById('rutinaEndDate');
        if (nuevaInicio && endInput) {
            endInput.min = nuevaInicio;
            endInput.value = nuevaInicio;
        }
    });
    addSafeEventListener('cancelGenerarRutinaBtn', 'click', () => {
        const modal = document.getElementById('generarRutinaModal');
        if (modal) modal.classList.remove('active');
    });
    addSafeEventListener('confirmGenerarRutinaBtn', 'click', async () => {
        const btn = document.getElementById('confirmGenerarRutinaBtn');
        const startDate = document.getElementById('rutinaStartDate').value;
        const endDate = document.getElementById('rutinaEndDate').value;
        // Recoger días seleccionados (checkboxes)
        const checkboxes = document.querySelectorAll('#rutinaDiasContainer input[type="checkbox"]:checked');
        const diasSeleccionados = Array.from(checkboxes).map(cb => parseInt(cb.value));
        // Recoger todas las franjas horarias configuradas
        const franjas = [];
        const filas = document.querySelectorAll('#rutinaFranjasContainer .rutina-franja-row');
        filas.forEach(fila => {
            const inicio = fila.querySelector('.rutina-inicio').value;
            const fin = fila.querySelector('.rutina-fin').value;
            const precio = fila.querySelector('.rutina-precio').value;
            if (inicio && fin) {
                franjas.push({
                    inicio,
                    fin,
                    precio: precio ? parseFloat(precio) : 0
                });
            }
        });
        if (!startDate || !endDate) {
            return alert("Debes seleccionar el rango de fechas (Desde y Hasta).");
        }
        if (diasSeleccionados.length === 0) {
            return alert("Selecciona al menos un día de la semana.");
        }
        if (franjas.length === 0) {
            return alert("Debes añadir al menos una franja horaria.");
        }
        btn.textContent = "Generando...";
        btn.disabled = true;
        try {
            // Lógica para centro o profesional independiente
            let fisioIdParaGuardar = currentUser.id;
            if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
                const selectRutina = document.getElementById('rutinaFisioSelect');
                if (!selectRutina || !selectRutina.value) {
                    btn.textContent = "Generar Sesiones";
                    btn.disabled = false;
                    return alert("Debes seleccionar para qué profesional son las sesiones.");
                }
                fisioIdParaGuardar = selectRutina.value;
            }
            const sesionesAGuardar = [];
            // Bucle fecha a fecha (idéntico a la app móvil)
            let fechaActual = new Date(startDate);
            fechaActual.setHours(0, 0, 0, 0);
            const fechaFin = new Date(endDate);
            fechaFin.setHours(0, 0, 0, 0);
            while (fechaActual <= fechaFin) {
                if (diasSeleccionados.includes(fechaActual.getDay())) {
                    const y = fechaActual.getFullYear();
                    const m = String(fechaActual.getMonth() + 1).padStart(2, '0');
                    const d = String(fechaActual.getDate()).padStart(2, '0');
                    const diaStr = `${y}-${m}-${d}`;
                    franjas.forEach(f => {
                        sesionesAGuardar.push({
                            fisio_id: fisioIdParaGuardar,
                            dia: diaStr,
                            hora: f.inicio,
                            hora_fin: f.fin,
                            precio: f.precio,
                            estado: 'libre'
                        });
                    });
                }
                fechaActual.setDate(fechaActual.getDate() + 1);
            }
            if (sesionesAGuardar.length === 0) {
                alert("No se ha generado ninguna sesión. Revisa que el rango de fechas coincida con los días seleccionados.");
                return;
            }
            // Inserción en lote en Supabase
            const { error } = await supabaseClient.from('horarios_disponibles').insert(sesionesAGuardar);
            if (error) throw error;
            alert(`¡Éxito! Se han publicado ${sesionesAGuardar.length} sesiones en tu calendario.`);
            document.getElementById('generarRutinaModal').classList.remove('active');
            window.cargarCalendarioMes(); // Refrescar calendario
        } catch (error) {
            console.error("Error al generar rutina:", error);
            alert("No se pudo generar la rutina: " + (error.message || error));
        } finally {
            btn.textContent = "Generar Sesiones";
            btn.disabled = false;
        }
    });
    // ==========================================
    // -- LÓGICA CLONADA DE LA APP (LIMPIAR DÍAS)
    // ==========================================
    addSafeEventListener('limpiarDiasBtn', 'click', () => {
        const modal = document.getElementById('limpiarDiasModal');
        if (modal) modal.classList.add('active');
    });
    addSafeEventListener('cancelLimpiarDiasBtn', 'click', () => {
        const modal = document.getElementById('limpiarDiasModal');
        if (modal) modal.classList.remove('active');
    });
    addSafeEventListener('confirmLimpiarDiasBtn', 'click', async () => {
        const btn = document.getElementById('confirmLimpiarDiasBtn');
        const startDate = document.getElementById('limpiarStartDate').value;
        const endDate = document.getElementById('limpiarEndDate').value;
        if (!startDate || !endDate) return alert("Selecciona fecha desde y hasta.");
        const confirmacion = confirm(`¿Estás seguro de que deseas eliminar todas las sesiones libres entre ${startDate} y ${endDate}?`);
        if (!confirmacion) return;
        btn.textContent = "Limpiando...";
        btn.disabled = true;
        try {
            // Buscamos todas las fechas en el rango para pasar al 'in' de Supabase
            let fechasAborrar = [];
            let current = new Date(startDate);
            let end = new Date(endDate);

            while (current <= end) {
                fechasAborrar.push(current.toISOString().split('T')[0]);
                current.setDate(current.getDate() + 1);
            }
            let fisioIdParaGuardar = currentUser.id;
            if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
                const fisioSelect = document.getElementById('sessionFisioSelect');
                if (fisioSelect && fisioSelect.value) fisioIdParaGuardar = fisioSelect.value;
            }
            // Exactamente como ejecutarLimpiezaDiasCompletos en la App
            const { error } = await supabaseClient
                .from('horarios_disponibles')
                .delete()
                .in('dia', fechasAborrar)
                .in('estado', ['libre', 'pausado'])
                .eq('fisio_id', fisioIdParaGuardar); // Para no borrar las del compañero si eres centro
            if (error) throw error;
            alert("Días vaciados correctamente.");
            document.getElementById('limpiarDiasModal').classList.remove('active');
            window.cargarCalendarioMes(); // Refrescar
        } catch (error) {
            console.error("Error al limpiar:", error);
            alert("Ocurrió un error al limpiar los días.");
        } finally {
            btn.textContent = "Vaciar Días";
            btn.disabled = false;
        }
    });

    addSafeEventListener('nextMonthBtn', 'click', () => {
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        window.cargarCalendarioMes();
    });

    // 4. Botones para cerrar modales (Añade estos ids a tu HTML si no los tienes)
    addSafeEventListener('cancelSessionBtn', 'click', () => {
        if (addSessionModal) addSessionModal.classList.remove('active');
    });

    // 5. Guardar Sesión Libre
    addSafeEventListener('saveSessionBtn', 'click', async () => {
        console.log("1. Botón Guardar pulsado");

        const diaInput = document.getElementById('sessionDate');
        const inicioInput = document.getElementById('sessionStart');
        const finInput = document.getElementById('sessionEnd');
        const precioInput = document.getElementById('sessionPrice');

        if (!diaInput || !inicioInput || !finInput || !precioInput) {
            console.error("2. ERROR: No se encuentran los campos en el HTML. Revisa los IDs.");
            return;
        }

        const dia = diaInput.value;
        const inicio = inicioInput.value;
        const fin = finInput.value;
        const precio = precioInput.value;

        if (!dia || !inicio || !fin) {
            console.warn("3. Faltan campos por rellenar");
            return alert('Completa todos los campos');
        }

        console.log("4. Intentando guardar en Supabase...", { dia, inicio, fin, precio });

        const btn = document.getElementById('saveSessionBtn');
        if (btn) btn.textContent = "Guardando...";

        try {
            let fisioIdParaGuardar = currentUser.id;
            if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
                const fisioSelect = document.getElementById('sessionFisioSelect');
                if (fisioSelect && fisioSelect.value) {
                    fisioIdParaGuardar = fisioSelect.value;
                } else {
                    alert("Debes seleccionar un profesional para asignarle la sesión.");
                    if (btn) btn.textContent = "Guardar Sesión";
                    return;
                }
            }

            const { error } = await supabaseClient
                .from('horarios_disponibles')
                .insert([{
                    fisio_id: fisioIdParaGuardar,
                    dia: dia,
                    hora: inicio,
                    hora_fin: fin,
                    precio: precio ? parseFloat(precio) : 0,
                    estado: 'libre'
                }]);

            if (error) throw error;
            console.log("5. Sesión guardada con éxito en la base de datos.");

            // --- INICIO BLOQUE NOTIFICACIÓN: AVISO A FAVORITOS ---
            try {
                // 1. Buscamos qué pacientes tienen a este fisio en favoritos
                const { data: listaFavoritos } = await supabaseClient
                    .from('favoritos')
                    .select('user_id')
                    .eq('fisio_id', fisioIdParaGuardar);

                if (listaFavoritos && listaFavoritos.length > 0) {
                    const idsPacientes = listaFavoritos.map(f => f.user_id);

                    // CORRECCIÓN: Si el array de IDs está vacío, Supabase da error en el .in()
                    if (idsPacientes.length > 0) {
                        // 2. Buscamos sus tokens de forma segura con el PASE VIP
                        const usuarios = [];
                        for (const id of idsPacientes) {
                            const { data: rpcData } = await supabaseClient.rpc('obtener_token_y_preferencias', { usuario_objetivo: id });
                            if (rpcData && rpcData.length > 0) usuarios.push(rpcData[0]);
                        }

                        const fechaBonita = dia.split('-').reverse().join('/');

                        // 3. Enviamos el Push a los que lo permitan
                        for (const u of (usuarios || [])) {
                            if (u.push_token && (u.alertas_nuevas_horas === true || u.alertas_nuevas_horas === null)) {
                                await fetch('https://corsproxy.io/?https://exp.host/--/api/v2/push/send', {
                                    method: 'POST',
                                    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        to: u.push_token,
                                        sound: 'default',
                                        title: '🔥 ¡Nuevos horarios disponibles!',
                                        body: `Tu profesional favorito acaba de publicar sesiones libres el ${fechaBonita} a las ${inicio}. ¡Corre a reservar!`
                                    })
                                });
                            }
                        }
                    }
                }
            } catch (err) {
                console.error("Error silencioso avisando a favoritos:", err);
            }
            // --- FIN BLOQUE NOTIFICACIÓN ---

            console.log("6. Cerrando modal y recargando calendario");
            const addSessionModal = document.getElementById('addSessionModal');
            if (addSessionModal) addSessionModal.classList.remove('active');

            // Limpiamos los campos para la próxima vez
            diaInput.value = '';
            inicioInput.value = '';
            finInput.value = '';

            window.cargarCalendarioMes();
        } catch (error) {
            console.error("ERROR CRÍTICO:", error);
            alert("Error al guardar la sesión: " + error.message);
        } finally {
            if (btn) btn.textContent = "Guardar Sesión"; // Restauramos el texto del botón
        }
    });
});

// ==========================================
// TIEMPO REAL: Sincronización instantánea con la App móvil
// ==========================================
let canalRealtimeCalendario = null;
function activarRealtimeCalendarioWeb() {
    if (!currentUser || canalRealtimeCalendario) return;
    canalRealtimeCalendario = supabaseClient
        .channel('realtime_calendario_web')
        .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'horarios_disponibles' },
            () => {
                console.log("Cambio detectado en citas desde la App -> Sincronizando Web...");
                window.cargarCalendarioMes();
            }
        )
        .subscribe();
}

window.cargarCalendarioMes = async function () {
    if (!currentUser) return;
    activarRealtimeCalendarioWeb();

    const title = document.getElementById('monthTitle');
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    title.textContent = `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;

    // Limpieza automática
    const hoyStr = formatearFecha(new Date());

    let listaIdsFisios = [currentUser.id];
    let mapFisios = {}; // Para guardar nombres de fisios

    if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
        const { data: fisiosData } = await supabaseClient
            .from('fisios')
            .select('user_id, nombre')
            .eq('clinica_id', window.currentProfileData.clinicaDataId);

        if (fisiosData && fisiosData.length > 0) {
            listaIdsFisios = fisiosData.map(f => f.user_id);
            fisiosData.forEach(f => mapFisios[f.user_id] = f.nombre);
        } else {
            // No tiene fisios, calendario vacío
            monthAppointments = [];
            renderizarGridMes();
            renderizarDiaSeleccionado();
            return;
        }
    }

    // Borramos los libres pasados (si es centro, para todos sus fisios)
    await supabaseClient.from('horarios_disponibles').delete()
        .in('fisio_id', listaIdsFisios)
        .in('estado', ['libre', 'pausado'])
        .lt('dia', hoyStr);

    // Rango del mes
    const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

    const { data, error } = await supabaseClient
        .from('horarios_disponibles')
        .select('*')
        .in('fisio_id', listaIdsFisios)
        .gte('dia', formatearFecha(startOfMonth))
        .lte('dia', formatearFecha(endOfMonth))
        .neq('estado', 'cancelado')
        .order('hora', { ascending: true });

    if (!error && data) {
        // Asignamos nombre del fisio si es clinica
        if (window.currentProfileData.rol === 'clinica') {
            data.forEach(c => { c.nombre_fisio = mapFisios[c.fisio_id] || 'Desconocido'; });
        }
        // Segundo paso ultra seguro: Si hay pacientes de App, traemos sus nombres
        const clienteIds = [...new Set(data.filter(c => c.cliente_id && !c.nombre_paciente).map(c => c.cliente_id))];
        if (clienteIds.length > 0) {
            const { data: users } = await supabaseClient.from('auth_user').select('id_supabase, username').in('id_supabase', clienteIds);
            if (users) {
                data.forEach(c => {
                    if (c.cliente_id && !c.nombre_paciente) {
                        const u = users.find(u => u.id_supabase === c.cliente_id);
                        if (u) c.nombre_paciente = u.username;
                    }
                });
            }
        }
        monthAppointments = data;
    } else {
        console.error("Error cargando sesiones", error);
        monthAppointments = [];
    }

    renderizarGridMes();
    renderizarDiaSeleccionado();
};

function renderizarGridMes() {
    const grid = document.getElementById('monthGrid');
    grid.innerHTML = '';

    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

    // Ajustar para que el Lunes sea el día 0
    let startDayOfWeek = firstDay.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    // Espacios vacíos antes del 1
    for (let i = 0; i < startDayOfWeek; i++) {
        grid.innerHTML += `<div class="month-day empty"></div>`;
    }

    // Días del mes
    const hoy = formatearFecha(new Date());
    const seleccionado = formatearFecha(selectedDate);

    for (let d = 1; d <= lastDay.getDate(); d++) {
        const fechaIteracion = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
        const diaStr = formatearFecha(fechaIteracion);

        let clases = "month-day";
        if (diaStr === hoy) clases += " today";
        if (diaStr === seleccionado) clases += " active";

        const tieneCitas = monthAppointments.some(cita => cita.dia === diaStr);
        const dotHtml = tieneCitas ? `<div class="dot"></div>` : '';

        const div = document.createElement('div');
        div.className = clases;
        div.innerHTML = `${d} ${dotHtml}`;
        div.onclick = () => {
            selectedDate = new Date(fechaIteracion);
            renderizarGridMes(); // Repintar para marcar el activo
            renderizarDiaSeleccionado();
        };
        grid.appendChild(div);
    }
}

function renderizarDiaSeleccionado() {
    const title = document.getElementById('selectedDayTitle');
    const list = document.getElementById('daySessionsList');

    const diaStr = formatearFecha(selectedDate);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    title.textContent = selectedDate.toLocaleDateString('es-ES', options);

    const citasDelDia = monthAppointments.filter(cita => cita.dia === diaStr);

    citasDelDia.sort((a, b) => {
        const [hA, mA] = a.hora.split(':').map(Number);
        const [hB, mB] = b.hora.split(':').map(Number);
        return (hA * 60 + mA) - (hB * 60 + mB);
    });

    if (citasDelDia.length === 0) {
        list.innerHTML = `<p class="text-light text-center mt-4">No hay sesiones este día.</p>`;
        return;
    }

    list.innerHTML = '';
    citasDelDia.forEach(s => {
        const item = document.createElement('div');
        item.className = `session-item ${s.estado === 'reservado' ? 'reserved' : s.estado === 'pausado' ? 'paused' : ''}`;
        // El nombre ya viene inyectado con el arreglo de arriba
        const patientName = s.nombre_paciente || 'Cliente';
        let fisioBadge = '';
        if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
            fisioBadge = `<div style="font-size:0.75rem; color:var(--primary); font-weight:600;"><i class="fa-solid fa-user"></i> ${s.nombre_fisio}</div>`;
        }
        const statusHtml = s.estado === 'reservado'
            ? `RESERVADO: ${patientName}`
            : s.estado === 'pausado'
                ? `<span style="color:#d97706; font-weight:700;">PAUSADA ⏸️</span>`
                : 'LIBRE';
        let content = `
            <div style="flex:1">
                <div class="session-time">${s.hora} - ${s.hora_fin}</div>
                ${fisioBadge}
                <div class="session-status">${statusHtml}</div>
                <div class="session-price">${s.precio > 0 ? `${s.precio}€` : 'A consultar'}</div>
            </div>
        `;
        if (s.estado === 'reservado') {
            item.style.cursor = 'pointer';
            if (s.cliente_id) {
                item.onclick = () => { if (window.abrirPacienteDesdeCalendario) window.abrirPacienteDesdeCalendario(s.cliente_id); };
            }
            content += `
                <div style="display:flex; align-items:center; gap:8px">
                    <button class="icon-btn" onclick="event.stopPropagation(); cancelarCitaReservada('${s.id}')" title="Cancelar / Liberar cita" style="width:30px; height:30px; background:#fee2e2; color:var(--danger)">
                        <i class="fa-solid fa-calendar-xmark" style="font-size:12px"></i>
                    </button>
                    <div style="color:var(--primary)"><i class="fa-solid fa-chevron-right"></i></div>
                </div>
            `;
        }
        if (s.estado === 'libre') {
            content += `
                <div style="display:flex; flex-direction:column; gap:5px">
                    <button class="icon-btn" onclick="openBookModal('${s.id}')" title="Reservar Manual" style="width:30px; height:30px; background:#e0f2fe; color:#0284c7"><i class="fa-solid fa-user-check" style="font-size:12px"></i></button>
                    <button class="icon-btn" onclick="togglePauseSession('${s.id}', false)" title="Pausar cita" style="width:30px; height:30px; background:#fef3c7; color:#d97706"><i class="fa-solid fa-pause" style="font-size:12px"></i></button>
                    <button class="icon-btn" onclick="deleteSession('${s.id}')" title="Borrar" style="width:30px; height:30px; background:#fee2e2; color:var(--danger)"><i class="fa-solid fa-trash" style="font-size:12px"></i></button>
                </div>
            `;
        } else if (s.estado === 'pausado') {
            content += `
                <div style="display:flex; flex-direction:column; gap:5px">
                    <button class="icon-btn" onclick="togglePauseSession('${s.id}', true)" title="Reanudar cita" style="width:30px; height:30px; background:#dcfce7; color:#16a34a"><i class="fa-solid fa-play" style="font-size:12px"></i></button>
                    <button class="icon-btn" onclick="deleteSession('${s.id}')" title="Borrar" style="width:30px; height:30px; background:#fee2e2; color:var(--danger)"><i class="fa-solid fa-trash" style="font-size:12px"></i></button>
                </div>
            `;
        }
        item.innerHTML = content;
        list.appendChild(item);

        item.innerHTML = content;
        list.appendChild(item);
    });
}

window.openBookModal = function (id) {
    const modal = document.getElementById('bookSessionModal');
    if (!modal) return;

    modal.dataset.sessionId = id;

    // Limpiar campos de "Nuevo Paciente"
    const inputNombre = document.getElementById('nuevoNombre');
    const inputEmail = document.getElementById('nuevoEmail');
    if (inputNombre) inputNombre.value = '';
    if (inputEmail) inputEmail.value = '';

    // Limpiar el buscador
    const buscador = document.getElementById('buscadorPaciente');
    if (buscador) {
        buscador.value = '';
        window.filtrarPacientes();
    }

    window.mostrarSeccion('pacientes');

    modal.classList.add('active');

    if (buscador) {
        setTimeout(() => buscador.focus(), 100);
    }
}

window.togglePauseSession = async function (id, estaPausada) {
    const accion = estaPausada
        ? "¿Quieres reanudar esta sesión para que vuelva a estar visible para clientes?"
        : "¿Quieres pausar u ocultar temporalmente esta sesión para clientes?";
    if (!confirm(accion)) return;
    const nuevoEstado = estaPausada ? 'libre' : 'pausado';
    try {
        const { error } = await supabaseClient
            .from('horarios_disponibles')
            .update({ estado: nuevoEstado })
            .eq('id', id);
        if (error) throw error;
        window.cargarCalendarioMes();
    } catch (error) {
        alert("Error al actualizar estado: " + error.message);
    }
};


window.deleteSession = async function (id) {
    if (!confirm("¿Seguro que quieres eliminar esta sesión?")) return;

    const { error } = await supabaseClient
        .from('horarios_disponibles')
        .delete()
        .eq('id', id);

    if (error) {
        alert("Error al eliminar: " + error.message);
    } else {
        // RECARGAR CALENDARIO
        window.cargarCalendarioMes();
    }
}

window.cancelarCitaReservada = async function (id) {
    if (!confirm("¿Deseas cancelar esta reserva y dejar el hueco libre de nuevo en el calendario?")) return;
    try {
        const { error } = await supabaseClient
            .from('horarios_disponibles')
            .update({
                estado: 'libre',
                cliente_id: null,
                nombre_paciente: null,
                motivo: null
            })
            .eq('id', id);
        if (error) throw error;
        alert("Sesión cancelada y liberada con éxito.");
        window.cargarCalendarioMes();
    } catch (err) {
        alert("Error al cancelar la sesión: " + err.message);
    }
};

async function cargarPacientesParaModal() {
    const lista = document.getElementById('listaPacientesGuardados');

    let listaIdsFisios = [currentUser.id];
    if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
        const { data: fisiosData } = await supabaseClient
            .from('fisios')
            .select('user_id')
            .eq('clinica_id', window.currentProfileData.clinicaDataId);
        if (fisiosData && fisiosData.length > 0) {
            listaIdsFisios = [currentUser.id, ...fisiosData.map(f => f.user_id)];
        }
    }

    const { data: misPacs } = await supabaseClient
        .from('mis_pacientes')
        .select('cliente_id, auth_user(username, foto_perfil_url)')
        .in('fisio_id', listaIdsFisios)
        .eq('activo', true);

    lista.innerHTML = misPacs.map(p => `
        <li onclick="seleccionarPaciente('${p.auth_user.username}')" style="cursor:pointer; padding:10px; border-bottom:1px solid #eee">
            <img src="${p.auth_user.foto_perfil_url || 'default-avatar.png'}" style="width:30px; border-radius:50%">
            ${p.auth_user.username}
        </li>
    `).join('');
}

window.mostrarSeccion = function (seccion) {
    document.getElementById('seccionPacientes').style.display = seccion === 'pacientes' ? 'block' : 'none';
    document.getElementById('seccionNuevo').style.display = seccion === 'nuevo' ? 'block' : 'none';

    const btnPac = document.getElementById('tabPacientesBtn');
    const btnNuev = document.getElementById('tabNuevoBtn');
    if (btnPac && btnNuev) {
        if (seccion === 'pacientes') {
            btnPac.classList.add('active');
            btnNuev.classList.remove('active');
        } else {
            btnNuev.classList.add('active');
            btnPac.classList.remove('active');
        }
    }

    if (seccion === 'pacientes') window.cargarPacientesParaModal();
};

// window.filtrarPacientes = function () {
//     const input = document.getElementById('buscadorPaciente');
//     if (!input) return;

//     const filter = input.value.toLowerCase();
//     const ul = document.getElementById('listaPacientesGuardados');
//     if (!ul) return;

//     const li = ul.getElementsByTagName('li');

//     for (let i = 0; i < li.length; i++) {
//         let txtValue = li[i].textContent || li[i].innerText;
//         li[i].style.display = txtValue.toLowerCase().indexOf(filter) > -1 ? "" : "none";
//     }
// };

// window.cargarPacientesParaModal = async function () {
//     const lista = document.getElementById('listaPacientesGuardados');
//     if (!lista) return;

//     // Traemos los datos
//     const { data: misPacs } = await supabaseClient
//         .from('mis_pacientes')
//         .select('cliente_id, auth_user(username, foto_perfil_url)')
//         .eq('fisio_id', currentUser.id);

//     if (!misPacs) return;

//     lista.innerHTML = misPacs.map(p => {
//         const nombre = p.auth_user.username || 'Paciente';
//         const inicial = nombre.charAt(0).toUpperCase();
//         const foto = p.auth_user.foto_perfil_url;

//         const avatarContent = foto
//             ? `<img src="${foto}" onerror="this.parentElement.innerHTML='${inicial}'">`
//             : inicial;

//         // Ahora, al hacer clic, llamamos directamente a la reserva
//         return `
//             <li class="patient-row" onclick="reservarPacienteExistente('${p.cliente_id}', '${nombre}')">
//                 <div class="avatar-mini">${avatarContent}</div>
//                 <span>${nombre}</span>
//             </li>
//         `;
//     }).join('');
// };

window.mostrarSeccion = function (seccion) {
    document.getElementById('seccionPacientes').style.display = seccion === 'pacientes' ? 'block' : 'none';
    document.getElementById('seccionNuevo').style.display = seccion === 'nuevo' ? 'block' : 'none';

    const btnPac = document.getElementById('tabPacientesBtn');
    const btnNuev = document.getElementById('tabNuevoBtn');
    if (btnPac && btnNuev) {
        if (seccion === 'pacientes') {
            btnPac.classList.add('active');
            btnNuev.classList.remove('active');
        } else {
            btnNuev.classList.add('active');
            btnPac.classList.remove('active');
        }
    }

    if (seccion === 'pacientes') window.cargarPacientesParaModal();
};

window.filtrarPacientes = function () {
    const input = document.getElementById('buscadorPaciente');
    if (!input) return;

    const filter = input.value.toLowerCase();
    const ul = document.getElementById('listaPacientesGuardados');
    if (!ul) return;

    const li = ul.getElementsByTagName('li');

    for (let i = 0; i < li.length; i++) {
        let txtValue = li[i].textContent || li[i].innerText;
        li[i].style.display = txtValue.toLowerCase().indexOf(filter) > -1 ? "" : "none";
    }
};

window.cargarPacientesParaModal = async function () {
    const lista = document.getElementById('listaPacientesGuardados');
    if (!lista) return;

    let listaIdsFisios = [currentUser.id];
    if (window.currentProfileData && window.currentProfileData.rol === 'clinica') {
        const { data: fisiosData } = await supabaseClient
            .from('fisios')
            .select('user_id')
            .eq('clinica_id', window.currentProfileData.clinicaDataId);
        if (fisiosData && fisiosData.length > 0) {
            listaIdsFisios = fisiosData.map(f => f.user_id);
        }
    }

    // Traemos los datos APLICANDO EL FILTRO DE ACTIVOS (Borrado Lógico)
    const { data: misPacs } = await supabaseClient
        .from('mis_pacientes')
        .select('cliente_id, auth_user(username, foto_perfil_url)')
        .in('fisio_id', listaIdsFisios)
        .eq('activo', true);

    if (!misPacs) return;

    lista.innerHTML = misPacs.map(p => {
        const nombre = p.auth_user.username || 'Cliente';
        const inicial = nombre.charAt(0).toUpperCase();
        const foto = p.auth_user.foto_perfil_url;

        const avatarContent = foto
            ? `<img src="${foto}" onerror="this.parentElement.innerHTML='${inicial}'">`
            : inicial;

        return `
            <li class="patient-row" onclick="reservarPacienteExistente('${p.cliente_id}', '${nombre}')">
                <div class="avatar-mini">${avatarContent}</div>
                <span>${nombre}</span>
            </li>
        `;
    }).join('');
};

window.reservarPacienteExistente = async function (clienteId, nombre) {
    if (!confirm(`¿Reservar cita para ${nombre}?`)) return;

    const modal = document.getElementById('bookSessionModal');
    const sessionId = modal.dataset.sessionId;

    try {
        const { error: errorCita } = await supabaseClient
            .from('horarios_disponibles')
            .update({
                estado: 'reservado',
                cliente_id: clienteId,
                nombre_paciente: nombre
            })
            .eq('id', sessionId);

        if (errorCita) throw errorCita;

        try {
            // Buscamos las preferencias del paciente
            const { data: rpcData } = await supabaseClient.rpc('obtener_token_y_preferencias', {
                usuario_objetivo: clienteId
            });
            const userPref = rpcData && rpcData.length > 0 ? rpcData[0] : null;

            // Si tiene token y no ha desactivado las alertas, le avisamos
            if (userPref && userPref.push_token && (userPref.alertas_citas === true || userPref.alertas_citas === null)) {

                // Necesitamos consultar la fecha y hora de la cita que acabamos de reservar
                const { data: citaInfo } = await supabaseClient
                    .from('horarios_disponibles')
                    .select('dia, hora')
                    .eq('id', sessionId)
                    .single();

                if (citaInfo) {
                    const fechaBonita = citaInfo.dia.split('-').reverse().join('/');

                    await fetch('https://corsproxy.io/?https://exp.host/--/api/v2/push/send', {
                        method: 'POST',
                        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            to: userPref.push_token,
                            sound: 'default',
                            title: '📅 Nueva Sesión Programada',
                            body: `Tu profesional te ha reservado una sesión el ${fechaBonita} a las ${citaInfo.hora}.`
                        })
                    });
                }
            }
        } catch (err) {
            console.error("Error enviando alerta de sesión al cliente:", err);
        }

        modal.classList.remove('active');
        window.cargarCalendarioMes();
    } catch (error) {
        console.error(error);
        alert("Error al reservar: " + error.message);
    }
};

// FLUJO 2: Reservar creando un paciente nuevo
window.finalizarReserva = async function () {
    const modal = document.getElementById('bookSessionModal');
    const sessionId = modal.dataset.sessionId;

    const nombre = document.getElementById('nuevoNombre').value.trim();

    // LÓGICA DE PREFIJOS
    const rawPhone = document.getElementById('nuevoTelefono').value.trim();
    const prefijo = document.getElementById('reserva-prefix').innerText;
    const telefono = rawPhone ? prefijo + rawPhone : null;

    const email = document.getElementById('nuevoEmail').value.trim();
    const fechaNac = document.getElementById('nuevoFechaNac').value.trim();

    if (!nombre) return alert("El nombre es obligatorio.");

    try {
        // Generador de UUID idéntico al de tu App
        const idSupabaseFantasma = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });

        const emailFinal = email ? email : `fantasma.${Math.random().toString(36).substring(2, 8)}@fysium.app`;

        // 1. Crear usuario en auth_user
        const { error: errorUsuario } = await supabaseClient
            .from('auth_user')
            .insert([{
                id_supabase: idSupabaseFantasma,
                email: emailFinal,
                username: nombre,
                telefono: telefono || null,
                fecha_nacimiento: fechaNac || null,
                es_fantasma: true
            }]);

        if (errorUsuario && errorUsuario.code !== '23505') throw errorUsuario;

        // 2. Vincularlo al Fisio (o al primer fisio de la clinica, o al seleccionado si hubiera selector, pero en "Mis Pacientes" el modal modalAddSessionFisioSelect no existe, lo vinculamos al fisio de la sesión)

        let fisioDestino = currentUser.id;
        if (window.currentProfileData.rol === 'clinica') {
            // Buscamos a quien pertenece la sesión seleccionada para vincular el paciente
            const { data: citaInfo } = await supabaseClient.from('horarios_disponibles').select('fisio_id').eq('id', sessionId).single();
            if (citaInfo) fisioDestino = citaInfo.fisio_id;
        }

        await supabaseClient
            .from('mis_pacientes')
            .insert([{ fisio_id: fisioDestino, cliente_id: idSupabaseFantasma }]);

        // 3. Reservar la cita
        const { error: errorCita } = await supabaseClient
            .from('horarios_disponibles')
            .update({
                estado: 'reservado',
                cliente_id: idSupabaseFantasma,
                nombre_paciente: nombre
            })
            .eq('id', sessionId);

        if (errorCita) throw errorCita;

        // Éxito: cerramos y recargamos
        modal.classList.remove('active');
        window.cargarCalendarioMes();

    } catch (error) {
        console.error(error);
        alert("Error al reservar y crear cliente: " + error.message);
    }
};

window.seleccionarPaciente = function (nombre) {
    document.getElementById('manualPatientName').value = nombre;
};

// Salto desde la vista global al día seleccionado
window.irADiaCalendario = function (fecha) {
    selectedDate = new Date(fecha);
    currentMonth = new Date(fecha);
    window.cargarCalendarioMes();
    const navCal = document.querySelector('.nav-item[data-tab="calendario"]');
    if (navCal) navCal.click();
};