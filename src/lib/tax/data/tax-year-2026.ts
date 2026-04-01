/**
 * 2026 indexed federal and provincial brackets (non-Quebec) and BPA values.
 * Estimates for educational use — verify against CRA / provincial finance for filing.
 */
import type { ProvinceCode } from "../provinces";

export const FEDERAL_BRACKETS_2026 = [
  { upper: 58_926, rate: 0.15 },
  { upper: 117_852, rate: 0.205 },
  { upper: 182_546, rate: 0.26 },
  { upper: 260_563, rate: 0.29 },
  { upper: Number.POSITIVE_INFINITY, rate: 0.33 },
] as const;

/** Federal basic personal amount (approximate). */
export const FEDERAL_BPA_2026 = 16_129;

/** Lowest federal rate (for BPA credit approximation). */
export const FEDERAL_LOWEST_RATE = 0.15;

export type ProvincialSchedule = {
  brackets: { upper: number; rate: number }[];
  bpa: number;
  lowestRate: number;
};

export const PROVINCIAL_2026: Record<ProvinceCode, ProvincialSchedule> = {
  AB: {
    brackets: [
      { upper: 158_257, rate: 0.1 },
      { upper: 474_771, rate: 0.12 },
      { upper: 712_158, rate: 0.13 },
      { upper: 1_026_000, rate: 0.14 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.15 },
    ],
    bpa: 15_705,
    lowestRate: 0.1,
  },
  BC: {
    brackets: [
      { upper: 49_279, rate: 0.0506 },
      { upper: 98_560, rate: 0.077 },
      { upper: 113_158, rate: 0.105 },
      { upper: 137_407, rate: 0.1229 },
      { upper: 186_306, rate: 0.147 },
      { upper: 259_829, rate: 0.168 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.205 },
    ],
    bpa: 12_580,
    lowestRate: 0.0506,
  },
  MB: {
    brackets: [
      { upper: 47_000, rate: 0.108 },
      { upper: 100_000, rate: 0.1275 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.174 },
    ],
    bpa: 15_705,
    lowestRate: 0.108,
  },
  NB: {
    brackets: [
      { upper: 51_306, rate: 0.094 },
      { upper: 102_614, rate: 0.14 },
      { upper: 190_060, rate: 0.16 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.195 },
    ],
    bpa: 13_044,
    lowestRate: 0.094,
  },
  NL: {
    brackets: [
      { upper: 44_192, rate: 0.087 },
      { upper: 88_382, rate: 0.145 },
      { upper: 157_792, rate: 0.158 },
      { upper: 223_212, rate: 0.173 },
      { upper: 282_214, rate: 0.183 },
      { upper: 564_429, rate: 0.198 },
      { upper: 1_128_858, rate: 0.213 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.218 },
    ],
    bpa: 10_818,
    lowestRate: 0.087,
  },
  NS: {
    brackets: [
      { upper: 29_590, rate: 0.0879 },
      { upper: 59_180, rate: 0.1495 },
      { upper: 93_000, rate: 0.1667 },
      { upper: 150_000, rate: 0.175 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.21 },
    ],
    bpa: 8_481,
    lowestRate: 0.0879,
  },
  NT: {
    brackets: [
      { upper: 51_306, rate: 0.059 },
      { upper: 102_614, rate: 0.122 },
      { upper: 167_085, rate: 0.1405 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.146 },
    ],
    bpa: 17_373,
    lowestRate: 0.059,
  },
  NU: {
    brackets: [
      { upper: 53_268, rate: 0.04 },
      { upper: 106_537, rate: 0.07 },
      { upper: 173_205, rate: 0.09 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.115 },
    ],
    bpa: 19_274,
    lowestRate: 0.04,
  },
  ON: {
    brackets: [
      { upper: 52_886, rate: 0.0505 },
      { upper: 105_775, rate: 0.0915 },
      { upper: 150_000, rate: 0.1116 },
      { upper: 220_000, rate: 0.1216 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.1316 },
    ],
    bpa: 13_130,
    lowestRate: 0.0505,
  },
  PE: {
    brackets: [
      { upper: 32_656, rate: 0.095 },
      { upper: 64_313, rate: 0.1347 },
      { upper: 105_000, rate: 0.166 },
      { upper: 140_000, rate: 0.175 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.185 },
    ],
    bpa: 13_000,
    lowestRate: 0.095,
  },
  SK: {
    brackets: [
      { upper: 52_057, rate: 0.105 },
      { upper: 148_843, rate: 0.125 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.145 },
    ],
    bpa: 19_016,
    lowestRate: 0.105,
  },
  YT: {
    brackets: [
      { upper: 55_867, rate: 0.064 },
      { upper: 111_733, rate: 0.09 },
      { upper: 173_205, rate: 0.103 },
      { upper: 500_000, rate: 0.128 },
      { upper: Number.POSITIVE_INFINITY, rate: 0.15 },
    ],
    bpa: 15_705,
    lowestRate: 0.064,
  },
};
