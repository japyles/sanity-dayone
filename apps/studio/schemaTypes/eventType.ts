import { defineType, defineField } from 'sanity';
import { CalendarIcon } from '@sanity/icons';
import { DoorsOpenInput } from './components/doorsOpenInput';

export const eventType = defineType({
    name: 'event',
    title: 'Event',
    type: 'document',
    icon: CalendarIcon,
    groups: [
        {name: 'details', title: 'Details'},
        {name: 'editorial', title: 'Editorial'},
    ],
    fields: [
        defineField({
            name: 'name',
            type: 'string',
            group: 'details',
        }),

        defineField({
            name: 'slug',
            type: 'slug',
            options: { source: 'name' },
            validation: (rule) => rule.required().error(`Required to generate a page on the website`),
            hidden: ({document}) => !document?.name, 
            group: 'details',
            readOnly: ({ value, currentUser }) => {
                // anyone can set the initial slug 
                if (!value) return false;

                const isAdmin = currentUser?.roles.some((role) => role.name === 'administrator')

                // only admin can change the slug 
                return !isAdmin;
            },
        }),

        defineField({
            name: 'eventType',
            type: 'string',
            options: {
                list: [ 'in-person', 'virtual' ],
                layout: 'radio',
            },
            group: 'details',
        }),

        defineField({
            name: 'date',
            type: 'datetime',
            group: 'details',
        }),

        defineField({
            name: 'doorsOpen',
            description: 'Number of minutes before the start time for admission',
            type: 'number',
            initialValue: 60,
            group: 'details',
            components: {
                input: DoorsOpenInput,
            }
        }),

        defineField({
            name: 'venue',
            type: 'reference',
            to: [{ type: 'venue' }],
            readOnly: ({value, document}) => !value && document?.eventType === 'virtual',
            validation: (rule) => rule.custom((value, context) => {
                if (value && context?.document?.eventType === 'virtual') {
                    return 'Only in-person events have a venue'
                }
                return true
            }),
            group: 'details',
        }),

        defineField({
            name: 'headline',
            type: 'reference',
            to: [{ type: 'artist' }],
            group: 'editorial',
        }),

        defineField({
            name: 'image',
            type: 'image',
            group: 'editorial',
        }),

        defineField({
            name: 'details',
            type: 'array',
            of: [{ type: 'block' }],
            group: 'editorial',
        }),

        defineField({ 
            name: 'tickets',
            type: 'url',
            group: 'editorial',
        }),

    ],
    
    preview: {
        select: {
            name: 'name',
            venue: 'venue.name',
            artist: 'headline.name',
            date: 'date',
            image: 'image',
        },
        prepare({ name, venue, artist, date, image }) {
            const nameFormatted = name || 'Untitled Event';
            const dateFormatted = date ? new Date(date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
            }) : '';
        
            return {
                title: artist ? `${nameFormatted} (${artist})` : nameFormatted,
                subtitle: venue ? `${dateFormatted} @ ${venue}` : dateFormatted,
                media: image || CalendarIcon,
            }
        }
    },
})