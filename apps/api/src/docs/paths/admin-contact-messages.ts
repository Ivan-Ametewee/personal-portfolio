import {
  listContactMessagesQuerySchema,
  updateContactMessageSchema,
} from '../../modules/admin-contact-messages/admin-contact-messages.schema.js';
import { collectionOf, errors, jsonBody, jsonResponse, pathParam, queryParams, ref, success } from '../openapi-helpers.js';

const secured = { security: [{ bearerAuth: [] }] };
const idParam = [pathParam('id', { type: 'string', format: 'uuid' })];
const tag = ['Admin: Messages'];

/** Contact message administration paths. */
export function contactMessageAdminPaths() {
  return {
    '/api/v1/admin/contact-messages': {
      get: {
        tags: tag, operationId: 'adminListContactMessages', summary: 'List contact messages', ...secured,
        description: 'Newest first. Cursor-paginated; filter by `status`.',
        parameters: queryParams(listContactMessagesQuerySchema),
        responses: { '200': jsonResponse('A page of messages.', collectionOf(ref('AdminContactMessage'), true)), ...errors(400, 401, 403, 500) },
      },
    },
    '/api/v1/admin/contact-messages/{id}': {
      get: {
        tags: tag, operationId: 'adminGetContactMessage', summary: 'Get a contact message', ...secured, parameters: idParam,
        responses: { '200': jsonResponse('The message.', success(ref('AdminContactMessage'))), ...errors(400, 401, 403, 404, 500) },
      },
      patch: {
        tags: tag, operationId: 'adminUpdateContactMessage', summary: 'Update message status', ...secured, parameters: idParam,
        requestBody: jsonBody(updateContactMessageSchema),
        responses: { '200': jsonResponse('Updated.', success(ref('AdminContactMessage'))), ...errors(400, 401, 403, 404, 500) },
      },
      delete: {
        tags: tag, operationId: 'adminDeleteContactMessage', summary: 'Delete a contact message', ...secured, parameters: idParam,
        responses: { '204': { description: 'Deleted.' }, ...errors(400, 401, 403, 404, 500) },
      },
    },
  };
}
