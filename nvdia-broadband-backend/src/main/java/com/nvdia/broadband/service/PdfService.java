package com.nvdia.broadband.service;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.nvdia.broadband.entity.Bill;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

@Service
public class PdfService {

    public ByteArrayInputStream generateInvoice(Bill bill) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, Color.BLACK);
            Paragraph title = new Paragraph("NVIDIA Fibernet Invoice", titleFont);
            title.setAlignment(Paragraph.ALIGN_CENTER);
            document.add(title);
            
            document.add(new Paragraph(" "));

            // Customer Details
            Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 12, Color.BLACK);
            document.add(new Paragraph("Invoice Number: INV-" + bill.getId(), textFont));
            
            String dateStr = bill.getBillDate() != null ? bill.getBillDate().toLocalDate().toString() : "N/A";
            document.add(new Paragraph("Date: " + dateStr, textFont));
            
            Font statusFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, bill.getStatus().equals("PAID") ? new Color(118, 185, 0) : Color.RED);
            document.add(new Paragraph("Status: " + bill.getStatus(), statusFont));
            document.add(new Paragraph(" "));
            
            document.add(new Paragraph("Billed To:", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.BLACK)));
            document.add(new Paragraph("Name: " + bill.getCustomerName(), textFont));
            document.add(new Paragraph("Mobile: " + bill.getCustomerMobile(), textFont));
            document.add(new Paragraph("Address: " + bill.getCustomerAddress(), textFont));
            document.add(new Paragraph(" "));

            // Table for Plan details
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            
            PdfPCell h1 = new PdfPCell(new Phrase("Plan Description", FontFactory.getFont(FontFactory.HELVETICA_BOLD)));
            h1.setBackgroundColor(Color.LIGHT_GRAY);
            table.addCell(h1);
            
            PdfPCell h2 = new PdfPCell(new Phrase("Validity", FontFactory.getFont(FontFactory.HELVETICA_BOLD)));
            h2.setBackgroundColor(Color.LIGHT_GRAY);
            table.addCell(h2);
            
            PdfPCell h3 = new PdfPCell(new Phrase("Late Fee (INR)", FontFactory.getFont(FontFactory.HELVETICA_BOLD)));
            h3.setBackgroundColor(Color.LIGHT_GRAY);
            table.addCell(h3);

            PdfPCell h4 = new PdfPCell(new Phrase("Amount (INR)", FontFactory.getFont(FontFactory.HELVETICA_BOLD)));
            h4.setBackgroundColor(Color.LIGHT_GRAY);
            table.addCell(h4);

            table.addCell(bill.getPlanName() + " (" + bill.getSpeed() + ")");
            table.addCell(bill.getValidity());
            
            double lateFee = bill.getLateFee() != null ? bill.getLateFee() : 0.0;
            table.addCell(String.valueOf(lateFee));
            table.addCell(String.valueOf(bill.getPrice()));

            document.add(table);
            document.add(new Paragraph(" "));
            
            // Total
            double totalAmt = bill.getPrice() + lateFee;
            Paragraph total = new Paragraph("Total Amount: INR " + totalAmt, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.BLACK));
            total.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(total);

            document.close();
        } catch (DocumentException ex) {
            ex.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
