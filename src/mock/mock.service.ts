import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MockService {
  private readonly logger = new Logger(MockService.name);

  async uploadMaterial(candidateId: string, filename: string): Promise<string> {
    const mockUrl = `mock://materials/${candidateId}/${uuidv4()}_${filename}`;
    this.logger.log(`[Mock Material Upload] Uploaded: ${mockUrl}`);
    return mockUrl;
  }

  async processPayment(applicationId: string, amount: number): Promise<{ success: boolean; paymentUrl: string }> {
    const paymentMockUrl = `mock://payments/${applicationId}/txn_${uuidv4()}`;
    this.logger.log(`[Mock Payment] Processed ${amount} RMB for application ${applicationId}: ${paymentMockUrl}`);
    return { success: true, paymentUrl: paymentMockUrl };
  }

  async sendSmsNotification(phone: string, message: string): Promise<{ success: boolean; logId: string }> {
    const logId = uuidv4();
    this.logger.log(`[Mock SMS] To: ${phone}, Message: ${message}, LogId: ${logId}`);
    return { success: true, logId };
  }

  async generateAdmissionTicketPdf(
    ticketNumber: string,
    candidateName: string,
    examName: string,
    room: string,
    seat: number,
  ): Promise<string> {
    const pdfMockUrl = `mock://tickets/${ticketNumber}_${uuidv4()}.pdf`;
    this.logger.log(`[Mock PDF] Generated ticket ${ticketNumber} for ${candidateName}: ${pdfMockUrl}`);
    return pdfMockUrl;
  }
}
