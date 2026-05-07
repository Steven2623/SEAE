let ultimoReporte = "";

// ───────────────── CONVERTIR FLUJOS ─────────────────

function convertirFlujos(texto) {

    return texto
        .split(",")
        .map(valor => Number(valor.trim()))
        .filter(valor => !isNaN(valor));
}

// ───────────────── MOSTRAR RESULTADO ─────────────────

function mostrarResultado(html, reporteTexto) {

    document.getElementById("resultado").innerHTML = html;

    ultimoReporte = reporteTexto;
}

// ───────────────── VPN ─────────────────

async function calcularVPN() {

    const inversion = Number(
        document.getElementById("vpnInversion").value
    );

    const tasa = Number(
        document.getElementById("vpnTasa").value
    );

    const flujos = convertirFlujos(
        document.getElementById("vpnFlujos").value
    );

    const datos = {
        inversionInicial: inversion,
        tasaDescuento: tasa,
        flujosCaja: flujos
    };

    const respuesta = await fetch("/vpn", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();

    let proceso = `
        <h3>Valor Presente Neto (VPN)</h3>

        <strong>Fórmula:</strong><br>
        VPN = -I₀ + Σ FC / (1+i)^n
        <br><br>

        <strong>Datos:</strong><br>
        Inversión inicial = $${inversion}<br>
        Tasa de descuento = ${(tasa * 100).toFixed(2)}%<br>
        Flujos = ${flujos.join(", ")}
        <br><br>

        <strong>Desarrollo paso a paso:</strong><br>
    `;

    let reporte = `
REPORTE VPN

FÓRMULA:
VPN = -I₀ + Σ FC / (1+i)^n

DATOS:
Inversión inicial = $${inversion}
Tasa de descuento = ${(tasa * 100).toFixed(2)}%
Flujos = ${flujos.join(", ")}

DESARROLLO:
`;

    let suma = 0;

    flujos.forEach((flujo, index) => {

        const n = index + 1;

        const vp = flujo / Math.pow(1 + tasa, n);

        suma += vp;

        proceso += `
            Año ${n}:<br>
            ${flujo} / (1 + ${tasa})^${n}
            = ${vp.toFixed(2)}
            <br><br>
        `;

        reporte += `
Año ${n}:
${flujo} / (1 + ${tasa})^${n}
= ${vp.toFixed(2)}

`;
    });

    proceso += `
        <strong>Suma de valores presentes:</strong><br>
        ${suma.toFixed(2)}
        <br><br>

        VPN = -${inversion} + ${suma.toFixed(2)}
        <br><br>

        <strong>Resultado final:</strong><br>
        VPN = $${data.resultado}
        <br><br>

        <strong>Decisión:</strong><br>
        ${data.decision}
    `;

    reporte += `
Suma VP = ${suma.toFixed(2)}

VPN = -${inversion} + ${suma.toFixed(2)}

RESULTADO FINAL:
VPN = $${data.resultado}

DECISIÓN:
${data.decision}
`;

    mostrarResultado(proceso, reporte);
}

// ───────────────── CAE ─────────────────

async function calcularCAE() {

    const inversion = Number(
        document.getElementById("caeInversion").value
    );

    const salvamento = Number(
        document.getElementById("caeSalvamento").value
    );

    const trema = Number(
        document.getElementById("caeTrema").value
    );

    const vida = Number(
        document.getElementById("caeVida").value
    );

    const costos = Number(
        document.getElementById("caeCostos").value
    );

    const ingresos = Number(
        document.getElementById("caeIngresos").value
    );

    const datos = {

        inversionInicial: inversion,
        valorSalvamento: salvamento,
        trema: trema,
        vidaUtil: vida,
        costosAnuales: costos,
        ingresosAnuales: ingresos
    };

    const respuesta = await fetch("/cae", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();

    const factorAP =
        (trema * Math.pow(1 + trema, vida)) /
        (Math.pow(1 + trema, vida) - 1);

    const factorAF =
        trema /
        (Math.pow(1 + trema, vida) - 1);

    const rc =
        inversion * factorAP -
        salvamento * factorAF;

    let proceso = `
        <h3>Costo Anual Equivalente (CAE)</h3>

        <strong>Fórmula:</strong><br>
        CAE = R - E - RC
        <br><br>

        <strong>Datos:</strong><br>
        Inversión = $${inversion}<br>
        Salvamento = $${salvamento}<br>
        TREMA = ${(trema * 100).toFixed(2)}%<br>
        Vida útil = ${vida}<br>
        Costos = $${costos}<br>
        Ingresos = $${ingresos}
        <br><br>

        <strong>Desarrollo paso a paso:</strong><br><br>

        Factor A/P:
        <br>

        (${trema}(1+${trema})^${vida}) /
        ((1+${trema})^${vida}-1)
        <br>

        = ${factorAP.toFixed(4)}
        <br><br>

        Factor A/F:
        <br>

        ${trema} /
        ((1+${trema})^${vida}-1)
        <br>

        = ${factorAF.toFixed(4)}
        <br><br>

        Recuperación de capital:
        <br>

        (${inversion} × ${factorAP.toFixed(4)})
        -
        (${salvamento} × ${factorAF.toFixed(4)})
        <br>

        RC = ${rc.toFixed(2)}
        <br><br>

        CAE =
        ${ingresos}
        -
        ${costos}
        -
        ${rc.toFixed(2)}
        <br><br>

        <strong>Resultado final:</strong><br>
        CAE = $${data.resultado}
        <br><br>

        <strong>Decisión:</strong><br>
        ${data.decision}
    `;

    let reporte = `
REPORTE CAE

FÓRMULA:
CAE = R - E - RC

DATOS:
Inversión = $${inversion}
Salvamento = $${salvamento}
TREMA = ${(trema * 100).toFixed(2)}%
Vida útil = ${vida}
Costos = $${costos}
Ingresos = $${ingresos}

DESARROLLO PASO A PASO:

Factor A/P:
(${trema}(1+${trema})^${vida}) /
((1+${trema})^${vida}-1)

= ${factorAP.toFixed(4)}

Factor A/F:
${trema} /
((1+${trema})^${vida}-1)

= ${factorAF.toFixed(4)}

RC:
(${inversion} × ${factorAP.toFixed(4)})
-
(${salvamento} × ${factorAF.toFixed(4)})

RC = ${rc.toFixed(2)}

CAE:
${ingresos}
-
${costos}
-
${rc.toFixed(2)}

RESULTADO FINAL:
CAE = $${data.resultado}

DECISIÓN:
${data.decision}
`;

    mostrarResultado(proceso, reporte);
}

// ───────────────── TIR ─────────────────

async function calcularTIR() {

    const inversion = Number(
        document.getElementById("tirInversion").value
    );

    const trema = Number(
        document.getElementById("tirTrema").value
    );

    const flujos = convertirFlujos(
        document.getElementById("tirFlujos").value
    );

    const datos = {

        inversionInicial: inversion,
        trema: trema,
        flujosCaja: flujos
    };

    const respuesta = await fetch("/tir", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();

    let proceso = `
        <h3>Tasa Interna de Retorno (TIR)</h3>

        <strong>Fórmula:</strong><br>
        0 = -I₀ + Σ FC / (1+TIR)^n
        <br><br>

        <strong>Datos:</strong><br>
        Inversión = $${inversion}<br>
        TREMA = ${(trema * 100).toFixed(2)}%<br>
        Flujos = ${flujos.join(", ")}
        <br><br>

        <strong>Proceso:</strong><br><br>

        El sistema realiza iteraciones sucesivas
        hasta encontrar una tasa que haga el VPN = 0.
        <br><br>

        <strong>Resultado final:</strong><br>
        TIR = ${data.resultado}%
        <br><br>

        <strong>Decisión:</strong><br>
        ${data.decision}
    `;

    let reporte = `
REPORTE TIR

FÓRMULA:
0 = -I₀ + Σ FC / (1+TIR)^n

DATOS:
Inversión = $${inversion}
TREMA = ${(trema * 100).toFixed(2)}%
Flujos = ${flujos.join(", ")}

PROCESO:
El sistema realiza iteraciones sucesivas
hasta encontrar una tasa que haga el VPN = 0.

RESULTADO FINAL:
TIR = ${data.resultado}%

DECISIÓN:
${data.decision}
`;

    mostrarResultado(proceso, reporte);
}

// ───────────────── COMPARAR ─────────────────

async function compararAlternativas() {

    const inversionA = Number(
        document.getElementById("compInvA").value
    );

    const tasaA = Number(
        document.getElementById("compTasaA").value
    );

    const flujosA = convertirFlujos(
        document.getElementById("compFlujosA").value
    );

    const inversionB = Number(
        document.getElementById("compInvB").value
    );

    const tasaB = Number(
        document.getElementById("compTasaB").value
    );

    const flujosB = convertirFlujos(
        document.getElementById("compFlujosB").value
    );

    const datos = {

        alternativaA: {

            inversionInicial: inversionA,
            tasaDescuento: tasaA,
            flujosCaja: flujosA
        },

        alternativaB: {

            inversionInicial: inversionB,
            tasaDescuento: tasaB,
            flujosCaja: flujosB
        }
    };

    const respuesta = await fetch("/comparar", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();

    let desarrolloA = "";

    let sumaA = 0;

    flujosA.forEach((flujo, index) => {

        const n = index + 1;

        const vp =
            flujo / Math.pow(1 + tasaA, n);

        sumaA += vp;

        desarrolloA += `
            Año ${n}:<br>
            ${flujo} / (1 + ${tasaA})^${n}
            = ${vp.toFixed(2)}
            <br><br>
        `;
    });

    let desarrolloB = "";

    let sumaB = 0;

    flujosB.forEach((flujo, index) => {

        const n = index + 1;

        const vp =
            flujo / Math.pow(1 + tasaB, n);

        sumaB += vp;

        desarrolloB += `
            Año ${n}:<br>
            ${flujo} / (1 + ${tasaB})^${n}
            = ${vp.toFixed(2)}
            <br><br>
        `;
    });

    let html = `

        <h3>Comparación de Alternativas</h3>

        <strong>Fórmula:</strong><br>
        VPN = -I₀ + Σ FC / (1+i)^n
        <br><br>

        <hr>

        <h3>Alternativa A</h3>

        <strong>Datos:</strong><br>
        Inversión = $${inversionA}<br>
        Tasa = ${(tasaA * 100).toFixed(2)}%<br>
        Flujos = ${flujosA.join(", ")}
        <br><br>

        <strong>Desarrollo paso a paso:</strong><br><br>

        ${desarrolloA}

        <strong>Suma VP:</strong><br>
        ${sumaA.toFixed(2)}
        <br><br>

        <strong>Resultado VPN A:</strong><br>
        $${data.vpnAlternativaA}

        <br><br>

        <hr>

        <h3>Alternativa B</h3>

        <strong>Datos:</strong><br>
        Inversión = $${inversionB}<br>
        Tasa = ${(tasaB * 100).toFixed(2)}%<br>
        Flujos = ${flujosB.join(", ")}
        <br><br>

        <strong>Desarrollo paso a paso:</strong><br><br>

        ${desarrolloB}

        <strong>Suma VP:</strong><br>
        ${sumaB.toFixed(2)}
        <br><br>

        <strong>Resultado VPN B:</strong><br>
        $${data.vpnAlternativaB}

        <br><br>

        <hr>

        <strong>Alternativa seleccionada:</strong><br>
        ${data.seleccionada}

        <br><br>

        <strong>Razón:</strong><br>
        ${data.razon}
    `;

    let reporte = `
REPORTE COMPARACIÓN DE ALTERNATIVAS

ALTERNATIVA A

Inversión = $${inversionA}
Tasa = ${(tasaA * 100).toFixed(2)}%
Flujos = ${flujosA.join(", ")}

VPN A:
$${data.vpnAlternativaA}

ALTERNATIVA B

Inversión = $${inversionB}
Tasa = ${(tasaB * 100).toFixed(2)}%
Flujos = ${flujosB.join(", ")}

VPN B:
$${data.vpnAlternativaB}

ALTERNATIVA SELECCIONADA:
${data.seleccionada}

RAZÓN:
${data.razon}
`;

    mostrarResultado(html, reporte);
}

// ───────────────── PDF ─────────────────

async function descargarReporte() {

    if (!ultimoReporte || ultimoReporte.trim() === "") {

        alert("Primero calcula un ejercicio.");
        return;
    }

    try {

        const respuesta = await fetch("/reporte", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                contenido: ultimoReporte
            })
        });

        if (!respuesta.ok) {

            alert("Error al generar PDF");
            return;
        }

        const blob = await respuesta.blob();

        const url = window.URL.createObjectURL(blob);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download = "reporte_seae.pdf";

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        window.URL.revokeObjectURL(url);

    } catch (error) {

        console.error(error);

        alert("No se pudo descargar el PDF");
    }
}