package edu.ues.seae.Proyecto_seae.controller;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfWriter;

import edu.ues.seae.Proyecto_seae.model.ReporteModel;
import edu.ues.seae.Proyecto_seae.model.SeaeModel;
import edu.ues.seae.Proyecto_seae.service.SeaeService;

import jakarta.servlet.http.HttpServletResponse;

@RestController
@CrossOrigin(origins = "*")
public class SeaeController {

    @Autowired
    private SeaeService seaeService;

    // ───────────────── VPN ─────────────────
    @PostMapping("/vpn")
    public Map<String, Object> calcularVPN(@RequestBody SeaeModel datos) {

        double resultado = seaeService.calcularVPN(datos);

        String decision = seaeService.decisionVPN(resultado);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("metodo", "Valor Presente Neto (VPN)");
        respuesta.put("resultado", resultado);
        respuesta.put("decision", decision);
        respuesta.put("unidad", "$");

        return respuesta;
    }

    // ───────────────── CAE ─────────────────
    @PostMapping("/cae")
    public Map<String, Object> calcularCAE(@RequestBody SeaeModel datos) {

        double resultado = seaeService.calcularCAE(datos);

        String decision = seaeService.decisionCAE(resultado);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("metodo", "Costo Anual Equivalente (CAE)");
        respuesta.put("resultado", resultado);
        respuesta.put("decision", decision);
        respuesta.put("unidad", "$/año");

        return respuesta;
    }

    // ───────────────── TIR ─────────────────
    @PostMapping("/tir")
    public Map<String, Object> calcularTIR(@RequestBody SeaeModel datos) {

        double resultado = seaeService.calcularTIR(datos);

        String decision = seaeService.decisionTIR(
                resultado,
                datos.getTrema()
        );

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("metodo", "Tasa Interna de Retorno (TIR)");
        respuesta.put("resultado", resultado);
        respuesta.put("decision", decision);
        respuesta.put("unidad", "%");

        return respuesta;
    }

    // ───────────────── COMPARAR ─────────────────
    @PostMapping("/comparar")
    public Map<String, Object> comparar(
            @RequestBody Map<String, SeaeModel> datos
    ) {

        SeaeModel alternativaA = datos.get("alternativaA");

        SeaeModel alternativaB = datos.get("alternativaB");

        double vpnA = seaeService.calcularVPN(alternativaA);

        double vpnB = seaeService.calcularVPN(alternativaB);

        String seleccionada = vpnA >= vpnB
                ? "Alternativa A"
                : "Alternativa B";

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("vpnAlternativaA", vpnA);
        respuesta.put("vpnAlternativaB", vpnB);
        respuesta.put("seleccionada", seleccionada);
        respuesta.put("razon", "Se selecciona la de mayor VPN");

        return respuesta;
    }

    // ───────────────── PDF DINÁMICO ─────────────────
    @PostMapping("/reporte")
    public void generarReporte(
            @RequestBody ReporteModel reporte,
            HttpServletResponse response
    ) throws IOException {

        response.setContentType("application/pdf");

        response.setHeader(
                "Content-Disposition",
                "attachment; filename=reporte_seae.pdf"
        );

        try {

            Document document = new Document();

            PdfWriter.getInstance(
                    document,
                    response.getOutputStream()
            );

            document.open();

            // ───────── ENCABEZADO ─────────

            document.add(new Paragraph(
                    "UNIVERSIDAD DE EL SALVADOR"
            ));

            document.add(new Paragraph(
                    "Facultad Multidisciplinaria de Occidente"
            ));

            document.add(new Paragraph(
                    "Ingeniería en Desarrollo de Software"
            ));

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "SISTEMA DE EVALUACIÓN DE ALTERNATIVAS ECONÓMICAS"
            ));

            document.add(new Paragraph("Proyecto SEAE"));

            document.add(new Paragraph(" "));

            // ───────── INTEGRANTES ─────────

            document.add(new Paragraph("Integrantes:"));

            document.add(new Paragraph("- Andrea Lisbeth Martinez Ramirez  "));
            document.add(new Paragraph("- Brenda Yaneth Trinidad Flores"));
            document.add(new Paragraph("- William Ernesto Cerna Salazar"));
            document.add(new Paragraph("-  Edwin Steven Duran Delgado "));
            document.add(new Paragraph("- Maybelin Gisselle Guzman Magaña "));

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "REPORTE DEL EJERCICIO"
            ));

            document.add(new Paragraph(" "));

            // ───────── CONTENIDO DINÁMICO ─────────

            String[] lineas = reporte
                    .getContenido()
                    .split("\n");

            for (String linea : lineas) {

                document.add(
                        new Paragraph(linea)
                );
            }

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "Reporte generado automáticamente "
                    + "desde Spring Boot."
            ));

            document.close();

        } catch (DocumentException e) {

            throw new IOException(e);
        }
    }
}