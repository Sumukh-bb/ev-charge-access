import { Request, Response } from 'express';

export const calculateChargingCost = (req: Request, res: Response): void => {
  try {
    const {
      batteryCapacity = 40.5,
      currentPercentage = 20,
      targetPercentage = 80,
      pricePerKWh = 18.5,
      chargingEfficiency = 90, // percent
      chargerPowerKw = 50,
    } = req.body;

    const bCap = Number(batteryCapacity);
    const currPct = Number(currentPercentage);
    const tgtPct = Number(targetPercentage);
    const price = Number(pricePerKWh);
    const eff = Number(chargingEfficiency) / 100;
    const power = Number(chargerPowerKw) || 50;

    if (tgtPct <= currPct) {
      res.status(400).json({
        success: false,
        message: 'Target battery percentage must be greater than current battery percentage.',
      });
      return;
    }

    if (bCap <= 0 || eff <= 0 || eff > 1) {
      res.status(400).json({
        success: false,
        message: 'Please provide valid battery capacity and charging efficiency (1-100%).',
      });
      return;
    }

    // Required battery energy
    const energyRequiredKWh = Number(((bCap * (tgtPct - currPct)) / 100).toFixed(2));

    // Grid energy factoring in converter and heat losses
    const gridEnergyKWh = Number((energyRequiredKWh / eff).toFixed(2));

    // Total cost in INR
    const totalCostINR = Number((gridEnergyKWh * price).toFixed(2));

    // Duration estimate
    // Tapering factor: Lithium batteries taper above 80% SoC
    const taperMultiplier = tgtPct > 80 ? 1.25 : 1.05;
    const chargingHours = (energyRequiredKWh / power) * taperMultiplier;
    const chargingDurationMins = Math.round(chargingHours * 60);

    // Operator comparison rates
    const operatorComparisons = [
      {
        provider: 'Residential / Home AC (BESCOM/TANGEDCO)',
        ratePerKWh: 7.5,
        estimatedCost: Number((gridEnergyKWh * 7.5).toFixed(2)),
        type: 'AC Slow (3.3 - 7.4 kW)',
      },
      {
        provider: 'BESCOM / Public Utility EV Hub',
        ratePerKWh: 15.0,
        estimatedCost: Number((gridEnergyKWh * 15.0).toFixed(2)),
        type: 'DC Fast (30 - 50 kW)',
      },
      {
        provider: 'Tata Power EZ Charge',
        ratePerKWh: 18.5,
        estimatedCost: Number((gridEnergyKWh * 18.5).toFixed(2)),
        type: 'DC Fast (60 kW)',
      },
      {
        provider: 'Zeon / Statiq Commercial Hub',
        ratePerKWh: 19.5,
        estimatedCost: Number((gridEnergyKWh * 19.5).toFixed(2)),
        type: 'DC Fast (60 kW)',
      },
      {
        provider: 'Jio-bp pulse Ultra Fast Hub',
        ratePerKWh: 21.0,
        estimatedCost: Number((gridEnergyKWh * 21.0).toFixed(2)),
        type: 'Ultra Fast DC (120 kW)',
      },
    ];

    res.status(200).json({
      success: true,
      data: {
        batteryCapacityKWh: bCap,
        currentPercentage: currPct,
        targetPercentage: tgtPct,
        energyRequiredKWh,
        gridEnergyKWh,
        energyLossKWh: Number((gridEnergyKWh - energyRequiredKWh).toFixed(2)),
        efficiencyPercent: Math.round(eff * 100),
        pricePerKWh: price,
        totalCostINR,
        estimatedDurationMins: chargingDurationMins,
        chargerPowerKw: power,
        operatorComparisons,
        assumptions: [
          'Grid energy accounts for inverter, BMS, and thermal heat dissipation.',
          'Charging duration accounts for EV battery charge tapering curve above 80% SoC.',
          'Actual tariffs may vary with local electricity duty, GST, and peak demand surcharges.',
        ],
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Calculation failed.' });
  }
};
