import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { mockSettings } from '@/test/settings';

const region = (name: string): Promise<HTMLElement> => screen.findByRole('region', { name });

describe('simulasi tarif', () => {
  const quote = {
    service: 'TITIP',
    distanceMeters: 5200,
    distanceSource: 'LANDMARKS',
    route: null,
    fare: 17500,
    isOutOfZone: true,
    breakdown: { billableKm: 6, source: 'TABLE', rawFare: 17500, roundingStep: 500 },
    talangan: { fee: 2000, limit: 100000 },
  };

  function mockQuote(): unknown[] {
    const bodies: unknown[] = [];
    server.use(
      http.post(apiUrl('/tariff/quote'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ data: quote });
      }),
    );
    return bodies;
  }

  it('menghitung antar patokan dan menampilkan rinciannya', async () => {
    mockSettings();
    const bodies = mockQuote();
    renderApp('/settings');
    const form = await region('Simulasi tarif');

    await userEvent.selectOptions(within(form).getByLabelText('Layanan'), 'TITIP');
    await within(form).findAllByRole('option', { name: 'SD Negeri' });
    await userEvent.selectOptions(within(form).getByLabelText('Jemput'), 'l-pasar');
    await userEvent.selectOptions(within(form).getByLabelText('Tujuan'), 'l-sd');
    await userEvent.click(within(form).getByRole('button', { name: 'Hitung' }));

    const result = await within(form).findByRole('status', { name: 'Hasil simulasi' });
    expect(result).toHaveTextContent('Rp17.500');
    expect(result).toHaveTextContent('5,2 km, ditagih 6 km');
    expect(result).toHaveTextContent('Luar zona');
    expect(result).toHaveTextContent('Fee talangan Rp2.000');
    expect(bodies).toEqual([
      { service: 'TITIP', pickupLandmarkId: 'l-pasar', dropLandmarkId: 'l-sd' },
    ]);
  });

  it('memakai jarak manual bila diisi', async () => {
    mockSettings();
    const bodies = mockQuote();
    renderApp('/settings');
    const form = await region('Simulasi tarif');

    await userEvent.type(within(form).getByLabelText('Atau jarak manual (km)'), '5,2');
    await userEvent.click(within(form).getByRole('button', { name: 'Hitung' }));

    await vi.waitFor(() => expect(bodies).toEqual([{ service: 'OJEK', distanceMeters: 5200 }]));
  });

  it('meminta patokan lengkap atau jarak', async () => {
    mockSettings();
    const bodies = mockQuote();
    renderApp('/settings');
    const form = await region('Simulasi tarif');

    await userEvent.click(within(form).getByRole('button', { name: 'Hitung' }));

    expect(
      await within(form).findByText('Pilih jemput dan tujuan, atau isi jarak'),
    ).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('mendahulukan jarak manual atas patokan yang sudah dipilih', async () => {
    mockSettings();
    const bodies = mockQuote();
    renderApp('/settings');
    const form = await region('Simulasi tarif');
    await within(form).findAllByRole('option', { name: 'SD Negeri' });

    await userEvent.selectOptions(within(form).getByLabelText('Jemput'), 'l-pasar');
    await userEvent.selectOptions(within(form).getByLabelText('Tujuan'), 'l-sd');
    await userEvent.type(within(form).getByLabelText('Atau jarak manual (km)'), '3');
    await userEvent.click(within(form).getByRole('button', { name: 'Hitung' }));

    await vi.waitFor(() => expect(bodies).toEqual([{ service: 'OJEK', distanceMeters: 3000 }]));
  });

  it('menolak jarak yang tidak terbaca, bukan beralih ke patokan', async () => {
    mockSettings();
    const bodies = mockQuote();
    renderApp('/settings');
    const form = await region('Simulasi tarif');
    await within(form).findAllByRole('option', { name: 'SD Negeri' });

    await userEvent.selectOptions(within(form).getByLabelText('Jemput'), 'l-pasar');
    await userEvent.selectOptions(within(form).getByLabelText('Tujuan'), 'l-sd');
    await userEvent.type(within(form).getByLabelText('Atau jarak manual (km)'), 'lima');
    await userEvent.click(within(form).getByRole('button', { name: 'Hitung' }));

    expect(await within(form).findByText('Isi jarak dalam km, mis. 4,8')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });
});
