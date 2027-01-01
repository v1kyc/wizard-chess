type Waiter = { line: (line: string) => void; fail: (error: Error) => void };
export class Engine {
  private static instance: Engine | null = null;
  static get(): Engine {
    return (Engine.instance ??= new Engine());
  }
  private worker: Worker;
  private ready: Promise<void>;
  private dead: Error | null = null;
  private waiters: Waiter[] = [];
  private lastSearch: Promise<unknown> = Promise.resolve();
  private moveTime = 500;
  private constructor() {
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`);
    this.worker.onmessage = (e: MessageEvent<string>) => {
      // copy to avoid skipping waiters when one removes itself
      [...this.waiters].forEach((waiter) => {
        waiter.line(e.data);
      });
    };
    this.ready = new Promise<void>((resolve, reject) => {
      this.worker.onerror = (e) => {
        const error = new Error(`Engine worker failed: ${e.message}`);
        reject(error);
        this.terminate(error);
      };
      this.init().then(resolve, reject);
    });
    this.ready.catch(() => {});
  }
  private async init(): Promise<void> {
    let reply = this.waitFor((line) => line === 'uciok');
    this.send('uci');
    await reply;
    reply = this.waitFor((line) => line === 'readyok');
    this.send('isready');
    await reply;
  }
  public async newGame() {
    return this.q(async () => {
      await this.ready;
      this.send('ucinewgame');
      const reply = this.waitFor((line) => line === 'readyok');
      this.send('isready');
      await reply;
    });
  }
  public async setLevel(skill: number, ms: number) {
    this.moveTime = ms;
    return this.q(async () => {
      await this.ready;
      this.send(`setoption name Skill Level value ${skill}`);
    });
  }
  private q<T>(task: () => Promise<T>): Promise<T> {
    const run = this.lastSearch.then(task);
    this.lastSearch = run.catch(() => {}); // a failed search must not block the next one
    return run;
  }
  public bestMove(fen: string, ms = this.moveTime): Promise<string> {
    return this.q(() => this.search(fen, ms));
  }
  public stop() {
    this.send('stop');
  }
  private terminate(error: Error) {
    if (this.dead) return;
    Engine.instance = null;
    this.dead = error;
    this.worker.terminate();
    this.waiters.forEach((w) => w.fail(error));
    this.waiters = [];
  }
  private async search(fen: string, ms: number): Promise<string> {
    await this.ready;
    const reply = this.waitFor((line) => line.startsWith('bestmove'));
    this.send(`position fen ${fen}`);
    this.send(`go movetime ${ms}`);
    return reply;
  }
  private send(msg: string): void {
    this.worker.postMessage(msg);
  }
  private waitFor(test: (line: string) => boolean): Promise<string> {
    if (this.dead) return Promise.reject(this.dead);
    return new Promise((resolve, reject) => {
      const waiter: Waiter = {
        line: (line) => {
          if (!test(line)) return;
          clearTimeout(timer);
          this.waiters = this.waiters.filter((w) => w !== waiter);
          resolve(line);
        },
        fail: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      };
      const timer = setTimeout(() => {
        this.terminate(new Error('The Engine timed out'));
      }, 30_000);
      this.waiters.push(waiter);
    });
  }
}
