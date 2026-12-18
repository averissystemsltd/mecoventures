'use client';

import * as React from 'react';
import Link from 'next/link';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { CmsTableRowsSkeleton } from '../../shared/cms-table-skeleton';
import { cmsListEmptyCopy, EmptyCmsState } from '../../shared/empty-cms-state';
import { CMS_SURFACE } from '../../shared/surface';
import { QuickEditRow } from './quick-edit-row';
import { destinationsListKeys, destinationsListQueryOptions } from './queries';
import {
  deleteDestinationsPermanently,
  emptyDestinationsTrash,
  quickEditDestination,
  restoreDestinations,
  trashDestinations
} from './service';
import type {
  DestinationListItem,
  DestinationListStatus,
  DestinationQuickEditInput
} from './types';

const COLUMN_COUNT = 6;

function confirmDelete(ids: string[], message: string): boolean {
  if (typeof window !== 'undefined' && !window.confirm(message)) return false;
  return ids.length > 0;
}

const STATUS_TABS: Array<{ value: DestinationListStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'trash', label: 'Trash' }
];

const listParsers = {
  status: parseAsStringEnum<DestinationListStatus>([
    'all',
    'published',
    'draft',
    'trash'
  ]).withDefault('all'),
  s: parseAsString.withDefault(''),
  country: parseAsString.withDefault(''),
  m: parseAsString.withDefault(''),
  paged: parseAsInteger.withDefault(1)
};

export function DestinationsList() {
  const queryClient = useQueryClient();
  const [params, setParams] = useQueryStates(listParsers, { shallow: true });
  const { status, s: search, country, m: month, paged: page } = params;

  const { data, isFetching, isPending } = useQuery({
    ...destinationsListQueryOptions({ status, search, country, month, page }),
    placeholderData: keepPreviousData
  });
  const showSkeleton = isPending || (isFetching && !data);

  const items = data?.items ?? [];
  const counts = data?.counts ?? { all: 0, published: 0, draft: 0, trash: 0 };
  const total = data?.total ?? 0;
  const pageSize = data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const isTrashView = status === 'trash';
  const hasFilters = Boolean(search || country || month);
  const emptyCopy = cmsListEmptyCopy({
    createHref: '/portal/destinations/new',
    createLabel: 'Add destination',
    entityPlural: 'destinations',
    hasFilters,
    isTrashView,
    status
  });
  const showBulkActions = counts.all > 0 || isTrashView;

  // Selection + quick-edit reset whenever the visible result set changes.
  const resetKey = `${status}|${search}|${country}|${month}|${page}`;
  const [selected, setSelected] = React.useState<string[]>([]);
  const [quickEditId, setQuickEditId] = React.useState<string | null>(null);
  const [bulkAction, setBulkAction] = React.useState('');
  const [searchInput, setSearchInput] = React.useState(search);
  React.useEffect(() => {
    setSelected([]);
    setQuickEditId(null);
    setBulkAction('');
  }, [resetKey]);
  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: destinationsListKeys.all });

  const trashMutation = useMutation({
    mutationFn: (ids: string[]) => trashDestinations(ids),
    onSuccess: (_data, ids) => {
      toast.success(ids.length > 1 ? `${ids.length} moved to trash.` : 'Moved to trash.');
      setSelected([]);
      void invalidate();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Action failed.')
  });

  const restoreMutation = useMutation({
    mutationFn: (ids: string[]) => restoreDestinations(ids),
    onSuccess: (_data, ids) => {
      toast.success(ids.length > 1 ? `${ids.length} restored.` : 'Restored.');
      setSelected([]);
      void invalidate();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Action failed.')
  });

  const deleteMutation = useMutation({
    mutationFn: (ids: string[]) => deleteDestinationsPermanently(ids),
    onSuccess: (_data, ids) => {
      toast.success(ids.length > 1 ? `${ids.length} deleted permanently.` : 'Deleted permanently.');
      setSelected([]);
      void invalidate();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Action failed.')
  });

  const emptyTrashMutation = useMutation({
    mutationFn: () => emptyDestinationsTrash(),
    onSuccess: () => {
      toast.success('Trash emptied.');
      setSelected([]);
      void invalidate();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Action failed.')
  });

  const quickEditMutation = useMutation({
    mutationFn: (input: DestinationQuickEditInput) => quickEditDestination(input),
    onSuccess: () => {
      toast.success('Destination updated.');
      setQuickEditId(null);
      void invalidate();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Update failed.')
  });

  const allSelected = items.length > 0 && selected.length === items.length;
  const someSelected = selected.length > 0 && !allSelected;

  function toggleAll() {
    setSelected(allSelected ? [] : items.map((item) => item.id));
  }
  function toggleOne(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function applyBulkAction() {
    if (!selected.length || !bulkAction) return;
    if (bulkAction === 'trash') trashMutation.mutate(selected);
    if (bulkAction === 'restore') restoreMutation.mutate(selected);
    if (bulkAction === 'delete') {
      if (
        confirmDelete(
          selected,
          `Permanently delete ${selected.length} destination(s)? This cannot be undone.`
        )
      ) {
        deleteMutation.mutate(selected);
      }
    }
  }

  function updateFilters(next: Partial<typeof params>) {
    void setParams({ ...next, paged: 1 });
  }

  const isBusy =
    isFetching ||
    trashMutation.isPending ||
    restoreMutation.isPending ||
    deleteMutation.isPending ||
    emptyTrashMutation.isPending;

  return (
    <div className='min-w-0 max-w-full space-y-3'>
      {/* Status tabs + search */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <nav className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm'>
          {STATUS_TABS.map((tab, index) => {
            const isActive = status === tab.value;
            const count = counts[tab.value];
            // Match WordPress: hide empty Draft tab, always show All/Published/Trash.
            if (tab.value === 'draft' && count === 0 && status !== 'draft') return null;
            return (
              <span key={tab.value} className='flex items-center'>
                {index > 0 ? <span className='mr-2 text-muted-foreground'>|</span> : null}
                <button
                  type='button'
                  onClick={() => void setParams({ status: tab.value, paged: 1 })}
                  className={cn(
                    'hover:text-[#004372]',
                    isActive ? 'font-semibold text-[#004372]' : 'text-muted-foreground'
                  )}
                >
                  {tab.label} <span className='text-muted-foreground'>({count})</span>
                </button>
              </span>
            );
          })}
        </nav>

        <form
          className='flex items-center gap-2'
          onSubmit={(event) => {
            event.preventDefault();
            updateFilters({ s: searchInput.trim() });
          }}
        >
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder='Search destinations'
            className='h-9 w-56'
          />
          <Button type='submit' size='sm' variant='outline'>
            Search
          </Button>
        </form>
      </div>

      {/* Toolbar: bulk actions + filters + count */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          {showBulkActions ? (
            <>
              <Select value={bulkAction || undefined} onValueChange={setBulkAction}>
                <SelectTrigger size='sm' className='w-40'>
                  <SelectValue placeholder='Bulk actions' />
                </SelectTrigger>
                <SelectContent className={CMS_SURFACE}>
                  {isTrashView ? (
                    <>
                      <SelectItem value='restore'>Restore</SelectItem>
                      <SelectItem value='delete'>Delete permanently</SelectItem>
                    </>
                  ) : (
                    <SelectItem value='trash'>Move to Trash</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <Button
                type='button'
                size='sm'
                variant='outline'
                disabled={!selected.length || !bulkAction || isBusy}
                onClick={applyBulkAction}
              >
                Apply
              </Button>
            </>
          ) : null}

          <Select
            value={month || 'all'}
            onValueChange={(value) => updateFilters({ m: value === 'all' ? '' : value })}
          >
            <SelectTrigger size='sm' className='w-40'>
              <SelectValue placeholder='All dates' />
            </SelectTrigger>
            <SelectContent className={CMS_SURFACE}>
              <SelectItem value='all'>All dates</SelectItem>
              {(data?.months ?? []).map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={country || 'all'}
            onValueChange={(value) => updateFilters({ country: value === 'all' ? '' : value })}
          >
            <SelectTrigger size='sm' className='w-44'>
              <SelectValue placeholder='All countries' />
            </SelectTrigger>
            <SelectContent className={CMS_SURFACE}>
              <SelectItem value='all'>All countries</SelectItem>
              {(data?.countries ?? []).map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isTrashView && counts.trash > 0 ? (
            <Button
              type='button'
              size='sm'
              variant='outline'
              isLoading={emptyTrashMutation.isPending}
              onClick={() => {
                if (confirmDelete(['x'], 'Permanently delete all trashed destinations?')) {
                  emptyTrashMutation.mutate();
                }
              }}
            >
              Empty trash
            </Button>
          ) : null}
        </div>

        <p className='text-muted-foreground text-sm'>{total} items</p>
      </div>

      {/* Table */}
      <div className='overflow-x-auto rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-10'>
                <Checkbox
                  checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                  onCheckedChange={toggleAll}
                  aria-label='Select all'
                />
              </TableHead>
              <TableHead>Destination</TableHead>
              <TableHead className='w-32'>Status</TableHead>
              <TableHead className='w-28'>Country</TableHead>
              <TableHead className='max-w-[10rem]'>Region</TableHead>
              <TableHead className='max-w-[12rem]'>Slug</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {showSkeleton ? (
              <CmsTableRowsSkeleton columns={COLUMN_COUNT} />
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMN_COUNT} className='py-12'>
                  <EmptyCmsState {...emptyCopy} />
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) =>
                quickEditId === item.id ? (
                  <QuickEditRow
                    key={item.id}
                    item={item}
                    columnCount={COLUMN_COUNT}
                    isSaving={quickEditMutation.isPending}
                    onCancel={() => setQuickEditId(null)}
                    onSave={(input) => quickEditMutation.mutate(input)}
                  />
                ) : (
                  <DestinationRow
                    key={item.id}
                    item={item}
                    isTrashView={isTrashView}
                    selected={selected.includes(item.id)}
                    onToggle={() => toggleOne(item.id)}
                    onQuickEdit={() => setQuickEditId(item.id)}
                    onTrash={() => trashMutation.mutate([item.id])}
                    onRestore={() => restoreMutation.mutate([item.id])}
                    onDelete={() => {
                      if (
                        confirmDelete(
                          [item.id],
                          `Permanently delete “${item.name}”? This cannot be undone.`
                        )
                      ) {
                        deleteMutation.mutate([item.id]);
                      }
                    }}
                  />
                )
              )
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 ? (
        <div className='flex items-center justify-end gap-2'>
          <span className='text-muted-foreground text-sm'>
            Page {page} of {totalPages}
          </span>
          <Button
            type='button'
            size='sm'
            variant='outline'
            disabled={page <= 1 || isBusy}
            onClick={() => void setParams({ paged: Math.max(1, page - 1) })}
          >
            <Icons.chevronLeft className='size-4' />
            Prev
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            disabled={page >= totalPages || isBusy}
            onClick={() => void setParams({ paged: Math.min(totalPages, page + 1) })}
          >
            Next
            <Icons.chevronRight className='size-4' />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === 'published') {
    return (
      <span className='inline-flex items-center rounded-[3px] border border-[#004372] px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-[#004372]'>
        Published
      </span>
    );
  }
  if (status === 'trash') {
    return (
      <span className='text-muted-foreground inline-flex items-center rounded-[3px] border px-2 py-0.5 text-xs font-medium uppercase tracking-wide'>
        Trash
      </span>
    );
  }
  return (
    <span className='text-muted-foreground inline-flex items-center rounded-[3px] border px-2 py-0.5 text-xs font-medium uppercase tracking-wide'>
      Draft
    </span>
  );
}

interface DestinationRowProps {
  item: DestinationListItem;
  isTrashView: boolean;
  selected: boolean;
  onToggle: () => void;
  onQuickEdit: () => void;
  onTrash: () => void;
  onRestore: () => void;
  onDelete: () => void;
}

function DestinationRow({
  item,
  isTrashView,
  selected,
  onToggle,
  onQuickEdit,
  onTrash,
  onRestore,
  onDelete
}: DestinationRowProps) {
  return (
    <TableRow data-state={selected ? 'selected' : undefined} className='group'>
      <TableCell>
        <Checkbox
          checked={selected}
          onCheckedChange={onToggle}
          aria-label={`Select ${item.name}`}
        />
      </TableCell>
      <TableCell>
        <div className='font-medium'>
          {isTrashView ? (
            <span>{item.name}</span>
          ) : (
            <Link
              href={`/portal/destinations/${item.id}`}
              className='text-[#004372] hover:underline'
            >
              {item.name}
            </Link>
          )}
        </div>
        <div className='mt-1 flex items-center gap-2 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100'>
          {isTrashView ? (
            <>
              <RowAction onClick={onRestore}>Restore</RowAction>
              <span aria-hidden>|</span>
              <RowAction onClick={onDelete} destructive>
                Delete Permanently
              </RowAction>
            </>
          ) : (
            <>
              <Link href={`/portal/destinations/${item.id}`} className='hover:text-[#004372]'>
                Edit
              </Link>
              <span aria-hidden>|</span>
              <RowAction onClick={onQuickEdit}>Quick Edit</RowAction>
              <span aria-hidden>|</span>
              <RowAction onClick={onTrash} destructive>
                Trash
              </RowAction>
              <span aria-hidden>|</span>
              <a
                href={`/destinations/${item.slug}`}
                target='_blank'
                rel='noopener noreferrer'
                className='hover:text-[#004372]'
              >
                View
              </a>
            </>
          )}
        </div>
      </TableCell>
      <TableCell>
        <StatusPill status={item.status} />
      </TableCell>
      <TableCell className='text-sm'>{item.country || '—'}</TableCell>
      <TableCell className='max-w-[10rem] truncate text-sm' title={item.region ?? undefined}>
        {item.region || '—'}
      </TableCell>
      <TableCell className='text-muted-foreground max-w-[12rem] truncate text-sm' title={item.slug}>
        {item.slug}
      </TableCell>
    </TableRow>
  );
}

function RowAction({
  onClick,
  destructive,
  children
}: {
  onClick: () => void;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={cn('hover:underline', destructive ? 'text-destructive' : 'hover:text-[#004372]')}
    >
      {children}
    </button>
  );
}
