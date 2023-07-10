'use strict';
import axios from 'axios';

export const syncDevAndQa = async (reqBody: any, url: string) => {
  const customConfig = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  //syncing dev and QA env
  const devSync = axios.post(
    process.env.STAGE_URL + '/external/' + url,
    reqBody,
    customConfig
  );
  const qaSync = axios.post(
    process.env.QA_URL + '/external/' + url,
    reqBody,
    customConfig
  );
  const clientSync = axios.post(
    process.env.CLIENT_STAGE_URL + '/external/' + url,
    reqBody,
    customConfig
  );
  return await Promise.all([devSync, qaSync, clientSync]);
  //syncing end
};
