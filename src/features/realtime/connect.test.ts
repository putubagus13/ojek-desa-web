import { FakeSocket } from '@/test/fake-socket';
import { connectRealtime } from './connect';

function setup(refresh = vi.fn(() => Promise.resolve())) {
  const socket = new FakeSocket();
  const handlers = {
    refresh,
    onChange: vi.fn(),
    onDriverChange: vi.fn(),
    onAlert: vi.fn(),
    onAssigned: vi.fn(),
    onKeyLocked: vi.fn(),
    onModeChange: vi.fn(),
    onLost: vi.fn(),
  };
  const stop = connectRealtime(socket, handlers);
  return { socket, stop, ...handlers };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/** Lewati jeda penggabungan event. */
const settle = () => vi.advanceTimersByTime(500);

describe('sambungan realtime', () => {
  it('memuat ulang setiap tersambung: event saat terputus tidak diulang server', () => {
    const { socket, onChange, onDriverChange, onLost } = setup();

    socket.receive('connect');
    settle();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onDriverChange).toHaveBeenCalledTimes(1);
    expect(onLost).toHaveBeenLastCalledWith(false);
  });

  it.each([
    'order.created',
    'order.updated',
    'order.status_changed',
    'alert.cleared',
    'dispatch.round_opened',
    'dispatch.interest_added',
    'dispatch.assigned',
    'dispatch.no_driver',
  ])('%s memuat ulang order', (event) => {
    const { socket, onChange } = setup();

    socket.receive(event, {});
    settle();

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it.each(['driver.status_changed', 'driver.updated'])(
    '%s memuat ulang driver, bukan order',
    (event) => {
      const { socket, onChange, onDriverChange } = setup();

      socket.receive(event, {});
      socket.receive(event, {});
      settle();

      expect(onDriverChange).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
    },
  );

  it('event order tidak memuat ulang driver', () => {
    const { socket, onDriverChange } = setup();

    socket.receive('order.updated', {});
    settle();

    expect(onDriverChange).not.toHaveBeenCalled();
  });

  it('event beruntun dari satu aksi hanya memuat ulang sekali', () => {
    const { socket, onChange } = setup();

    socket.receive('order.updated', {});
    socket.receive('order.status_changed', {});
    socket.receive('alert.cleared', {});
    settle();

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('arus event tanpa jeda tetap memuat ulang secara berkala', () => {
    const { socket, onChange } = setup();

    for (let i = 0; i < 10; i += 1) {
      socket.receive('dispatch.interest_added', {});
      vi.advanceTimersByTime(300);
    }

    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it('muat ulang yang tertunda dibatalkan saat dihentikan', () => {
    const { socket, stop, onChange } = setup();

    socket.receive('order.created', {});
    stop();
    settle();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('meneruskan pesan alert yang sah saja', () => {
    const { socket, onAlert } = setup();

    socket.receive('alert.raised', { type: 'NOT_HEADING', message: 'Driver belum berangkat' });
    socket.receive('alert.raised', { message: 7 });

    expect(onAlert.mock.calls).toEqual([['Driver belum berangkat']]);
  });

  it('diputus server: perbarui token dulu, baru menyambung lagi', async () => {
    const { socket, refresh, onLost } = setup();

    socket.drop('disconnect', 'io server disconnect');
    expect(onLost).toHaveBeenLastCalledWith(true);
    await vi.advanceTimersByTimeAsync(1000);

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(socket.connects).toBe(1);
  });

  it('gangguan jaringan biasa disambung ulang oleh Socket.IO sendiri', async () => {
    const { socket, refresh } = setup();

    socket.receive('disconnect', 'transport close');
    await vi.advanceTimersByTimeAsync(60_000);

    expect(refresh).not.toHaveBeenCalled();
    expect(socket.connects).toBe(0);
  });

  it('jeda membesar bila terus ditolak, dan kembali pendek setelah berhasil', async () => {
    const { socket } = setup(vi.fn(() => Promise.reject(new Error('sesi habis'))));
    const reject = () => socket.drop('connect_error', { data: { code: 'UNAUTHORIZED' } });

    reject();
    await vi.advanceTimersByTimeAsync(1000);
    reject();
    await vi.advanceTimersByTimeAsync(1999);
    expect(socket.connects).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(socket.connects).toBe(2);

    socket.receive('connect');
    reject();
    await vi.advanceTimersByTimeAsync(1000);
    expect(socket.connects).toBe(3);
  });

  it('peran yang tidak diizinkan tidak dicoba lagi', async () => {
    const { socket } = setup();

    socket.drop('connect_error', { data: { code: 'FORBIDDEN_ROLE' } });
    await vi.advanceTimersByTimeAsync(60_000);

    expect(socket.connects).toBe(0);
  });

  it('setelah dihentikan tidak menyambung lagi', async () => {
    const { socket, stop } = setup();

    socket.drop('disconnect', 'io server disconnect');
    stop();
    await vi.advanceTimersByTimeAsync(60_000);

    expect(socket.connects).toBe(0);
  });

  it('memberi tahu hanya untuk order yang dipilihkan bot', () => {
    const { socket, onAssigned } = setup();

    socket.receive('dispatch.assigned', { orderId: 'o-1', driverId: 'd-1', decidedBy: 'BOT' });
    socket.receive('dispatch.assigned', { orderId: 'o-2', driverId: 'd-1', decidedBy: 'ADMIN' });
    socket.receive('dispatch.assigned', { salah: true });

    expect(onAssigned.mock.calls).toEqual([['o-1']]);
  });

  it('meneruskan nama akun yang Kunci Dispatch-nya terblokir', () => {
    const { socket, onKeyLocked } = setup();

    socket.receive('auth.dispatch_key_locked', { userId: 'u-sari', username: 'sari' });
    socket.receive('auth.dispatch_key_locked', {});

    expect(onKeyLocked.mock.calls).toEqual([['sari']]);
  });

  it.each(['dispatch.mode_changed', 'bot.health'])('memuat ulang mode pada %s', (event) => {
    const { socket, onModeChange } = setup();

    socket.receive(event, {});

    expect(onModeChange).toHaveBeenCalledOnce();
  });
});
