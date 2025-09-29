import Cors from 'cors';
import { NextApiRequest, NextApiResponse } from 'next';

const cors = Cors({
  methods: ['GET', 'POST', 'OPTIONS'], 
  origin: ['https://digitalregintel.com', 'http://localhost:3000','*'], 
});

export function runCors(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  return new Promise((resolve, reject) => {
    cors(req, res, (result:any) => {
      if (result instanceof Error) {
        reject(result);
      }
      resolve(result);
    });
  });
}
