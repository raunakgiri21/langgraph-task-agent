import { Component, inject, signal } from '@angular/core';
import { FinalView, InterruptView } from '../../core/types/types';
import { RunLogs } from '../../shared/components/run-logs/run-logs';
import { AgentForm } from '../../shared/components/agent-form/agent-form';
import { ChatService } from '../../core/services/chat.service';

@Component({
  selector: 'app-home',
  imports: [AgentForm, RunLogs],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  loading = signal<Boolean>(false);
  interrupt = signal<InterruptView | null>(null);
  final = signal<FinalView | null>(null);
  threadId = signal<string | null>(null);

  apiService = inject(ChatService);

  onAgentStart = async (text: string) => {
    this.loading.set(true);
    this.final.set(null);
    this.interrupt.set(null);
    this.threadId.set(null);

    try {
      const res: any = await this.apiService.startAgent(text);
      if (res.status === 'error') {
        throw new Error(res.error || 'Got Error Response From Api');
      }
      if (res.data?.kind === 'needs_approval') {
        this.interrupt.set(res.data.interrupt);
        this.threadId.set(res.data.interrupt.threadId);
      } else if (res.data?.kind === 'final') {
        this.final.set(res.data.final);
      } else {
        throw new Error('Unexpected response from API');
      }
    } catch (error) {
      console.error(error);
    } finally {
      this.loading.set(false);
    }
  };

  handleOnApprove = async (threadId: string) => {
    if (!this.threadId() || this.threadId() !== threadId) {
      console.error('Thread ID is null or undefined');
      return;
    }
    this.loading.set(true);
    try {
      const res: any = await this.apiService.approveAgent(threadId, true);
      if (res.status === 'error') {
        throw new Error(res.error || 'Got Error Response From Api');
      }
      if (res.data?.kind === 'final') {
        this.final.set(res.data.final);
        this.interrupt.set(null);
        this.threadId.set(null);
      } else {
        throw new Error('Unexpected response from API');
      }
    } catch (error) {
      this.final.set({
        status: 'cancelled',
        message: 'An error occurred while approving the agent run. Please try again.',
      });
      console.error(error);
    } finally {
      this.loading.set(false);
    }
  };

  handleOnReject = async (threadId: string) => {
    if (!this.threadId() || this.threadId() !== threadId) {
      console.error('Thread ID is null or undefined');
      return;
    }
    this.loading.set(true);
    try {
      const res: any = await this.apiService.approveAgent(threadId, false);
      if (res.status === 'error') {
        throw new Error(res.error || 'Got Error Response From Api');
      }
      if (res.data?.kind === 'final') {
        this.final.set(res.data.final);
        this.interrupt.set(null);
        this.threadId.set(null);
      } else {
        throw new Error('Unexpected response from API');
      }
    } catch (error) {
      this.final.set({
        status: 'cancelled',
        message: 'An error occurred while rejecting the agent run. Please try again.',
      });
      console.error(error);
    } finally {
      this.loading.set(false);
    }
  };
}
