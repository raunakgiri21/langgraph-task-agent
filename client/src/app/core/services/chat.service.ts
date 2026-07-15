import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private http = inject(HttpClient);

  async startAgent(input: string) {
    return firstValueFrom(
      this.http.post('/agent', {
        input: input,
      }),
    );
  }

  async approveAgent(threadId: string, approve: boolean) {
    return firstValueFrom(
      this.http.post('/agent/approve', {
        threadId: threadId,
        approve: approve,
      }),
    );
  }
}
