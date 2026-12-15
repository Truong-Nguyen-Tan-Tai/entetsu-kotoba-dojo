import { Test } from '@nestjs/testing';
import { AppController } from './app.controller.js';

describe('AppController', () => {
  it('reports health', async () => {
    const app = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();
    expect(app.get(AppController).health()).toEqual({ status: 'ok' });
  });
});
